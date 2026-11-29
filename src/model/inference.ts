import { Asset } from 'expo-asset';
import { INFERENCE_CONFIG } from './inferenceConfig';
import { CLASS_LABELS, MODEL_ASSET } from './modelBundle.generated';
import { preprocessImage, type ImageQuality } from './preprocess';

/**
 * On-device inference for the AgriVision run2 ConvNeXt-Tiny.
 *
 * Everything degrades honestly:
 *  - model files not installed  → status 'not-installed'
 *  - native runtime unavailable (Expo Go, web) → status 'runtime-unavailable'
 *  - calibrated confidence below 0.77 → status 'unsure' (the model abstains)
 * The UI falls back to the demo pipeline for the first two and shows the
 * retake guidance for the third. A fabricated label is never presented
 * as a model result.
 */

export type ModelStatus =
  | 'ready'
  | 'not-installed'
  | 'runtime-unavailable';

export interface ScoredClass {
  index: number;
  label: string;
  crop: string;
  disease: string;
  /** Calibrated probability (temperature-scaled softmax), 0–1. */
  probability: number;
}

export type Prediction =
  | {
      kind: 'diagnosis';
      top: ScoredClass;
      top3: ScoredClass[];
      quality: ImageQuality;
      inferenceMs: number;
    }
  | {
      kind: 'unsure';
      /** Best guess, kept for transparency — never shown as a diagnosis. */
      top: ScoredClass;
      top3: ScoredClass[];
      quality: ImageQuality;
      inferenceMs: number;
    }
  | { kind: 'unavailable'; status: Exclude<ModelStatus, 'ready'> };

/** Split a run2 label ("Tomato___Early_blight", "tomato__late_blight", …). */
export function parseClassLabel(label: string): { crop: string; disease: string } {
  const cleaned = label.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  const sep = label.indexOf('___');
  const sep2 = label.indexOf('__');
  const cut = sep >= 0 ? sep : sep2;
  if (cut > 0) {
    const crop = label.slice(0, cut).replace(/_/g, ' ').trim();
    const disease = label
      .slice(cut + (sep >= 0 ? 3 : 2))
      .replace(/_/g, ' ')
      .trim();
    if (crop && disease) return { crop: titleCase(crop), disease: titleCase(disease) };
  }
  return { crop: 'Unknown crop', disease: titleCase(cleaned) };
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getModelStatus(): ModelStatus {
  if (MODEL_ASSET == null || CLASS_LABELS.length !== INFERENCE_CONFIG.numClasses) {
    return 'not-installed';
  }
  try {
    // Lazy require: the package's JS is harmless, but its native module
    // only exists in a development build — never import it at module load.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ort = require('onnxruntime-react-native');
    if (!ort?.InferenceSession) return 'runtime-unavailable';
    return 'ready';
  } catch {
    return 'runtime-unavailable';
  }
}

export function isModelReady(): boolean {
  return getModelStatus() === 'ready';
}

type OrtSession = {
  inputNames: string[];
  outputNames: string[];
  run: (feeds: Record<string, unknown>) => Promise<Record<string, { data: Float32Array }>>;
};

let sessionPromise: Promise<OrtSession> | null = null;

async function loadSession(): Promise<OrtSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ort = require('onnxruntime-react-native');
      const [asset] = await Asset.loadAsync(MODEL_ASSET as number);
      const uri = asset.localUri ?? asset.uri;
      if (!uri) throw new Error('Model asset has no local URI');
      // onnxruntime wants a plain file path, not a file:// URI.
      const path = uri.replace(/^file:\/\//, '');
      return (await ort.InferenceSession.create(path)) as OrtSession;
    })();
    // Don't cache a failure forever — a later attempt may succeed.
    sessionPromise.catch(() => {
      sessionPromise = null;
    });
  }
  return sessionPromise;
}

function calibratedProbs(logits: Float32Array): Float64Array {
  const t = INFERENCE_CONFIG.temperature;
  const scaled = new Float64Array(logits.length);
  let max = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    scaled[i] = logits[i] / t;
    if (scaled[i] > max) max = scaled[i];
  }
  let sum = 0;
  for (let i = 0; i < scaled.length; i++) {
    scaled[i] = Math.exp(scaled[i] - max);
    sum += scaled[i];
  }
  for (let i = 0; i < scaled.length; i++) scaled[i] /= sum;
  return scaled;
}

async function runOnce(
  session: OrtSession,
  imageUri: string,
  flip: boolean,
  TensorCtor: any,
): Promise<{ probs: Float64Array; quality: ImageQuality }> {
  const { tensor, quality } = await preprocessImage(imageUri, { flipHorizontal: flip });
  const size = INFERENCE_CONFIG.inputSize;
  const input = new TensorCtor('float32', tensor, [1, 3, size, size]);
  const inputName = session.inputNames[0] ?? 'input';
  const outputName = session.outputNames[0];
  const results = await session.run({ [inputName]: input });
  const logits = results[outputName]?.data;
  if (!logits || logits.length !== CLASS_LABELS.length) {
    throw new Error(
      `Model output shape mismatch (got ${logits?.length ?? 0}, expected ${CLASS_LABELS.length})`,
    );
  }
  return { probs: calibratedProbs(logits), quality };
}

/**
 * Run the model on a photo. `cropHint` (the crop the farmer selected)
 * restricts the decision to that crop's classes when the label set has
 * at least two of them — crop-known mode is where run2 is strongest
 * (macro-F1 0.932 on target crops).
 */
export async function runInference(
  imageUri: string,
  opts?: { cropHint?: string },
): Promise<Prediction> {
  const status = getModelStatus();
  if (status !== 'ready') return { kind: 'unavailable', status };

  const started = Date.now();
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ort = require('onnxruntime-react-native');
    const session = await loadSession();

    const main = await runOnce(session, imageUri, false, ort.Tensor);
    let probs = main.probs;
    if (INFERENCE_CONFIG.ttaFlip) {
      const flipped = await runOnce(session, imageUri, true, ort.Tensor);
      const avg = new Float64Array(probs.length);
      for (let i = 0; i < probs.length; i++) avg[i] = (probs[i] + flipped.probs[i]) / 2;
      probs = avg;
    }

    const scored: ScoredClass[] = CLASS_LABELS.map((label, index) => {
      const { crop, disease } = parseClassLabel(label);
      return { index, label, crop, disease, probability: probs[index] };
    });

    let pool = scored;
    const rawHint = opts?.cropHint?.trim().toLowerCase();
    // The UI's crop names don't all match the label set's plant names.
    const CROP_ALIASES: Record<string, string> = {
      maize: 'corn',
      chilli: 'pepper',
      chili: 'pepper',
      brinjal: 'eggplant',
    };
    const hint = rawHint ? (CROP_ALIASES[rawHint] ?? rawHint) : undefined;
    if (hint && hint !== 'other') {
      const inCrop = scored.filter((s) => s.crop.toLowerCase().replace(/\s+/g, '_') === hint);
      if (inCrop.length >= 2) pool = inCrop;
    }
    const top3 = [...pool].sort((a, b) => b.probability - a.probability).slice(0, 3);
    const top = top3[0];
    const inferenceMs = Date.now() - started;

    if (top.probability < INFERENCE_CONFIG.abstainBelow) {
      return { kind: 'unsure', top, top3, quality: main.quality, inferenceMs };
    }
    return { kind: 'diagnosis', top, top3, quality: main.quality, inferenceMs };
  } catch (err) {
    console.warn('[AgriVision model] inference failed, falling back:', err);
    return { kind: 'unavailable', status: 'runtime-unavailable' };
  }
}

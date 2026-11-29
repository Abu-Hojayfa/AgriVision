import type { Diagnosis, Recommendation } from '../types';
import type { Prediction } from './inference';

/**
 * Turn a model prediction into the Diagnosis shape the result screen
 * renders. Deliberate honesty rules:
 *  - severityPct is null — a classifier names the disease, it does not
 *    measure how much of the leaf/field is affected.
 *  - Recommendations are a generic action structure (today / 3 days /
 *    this week). They never name a chemical dose — dosing belongs to
 *    the product label + Dose Calculator + the local SAAO, and the text
 *    says so.
 *  - An abstention becomes an "unsure" diagnosis with retake guidance,
 *    never the model's best guess dressed up as an answer.
 */

function bandFor(probability: number): Diagnosis['confidenceBand'] {
  if (probability >= 0.9) return 'high';
  if (probability >= 0.77) return 'moderate';
  return 'low';
}

function riskFor(disease: string, probability: number): Diagnosis['riskLevel'] {
  if (/healthy/i.test(disease)) return 'low';
  if (probability >= 0.9) return 'high';
  if (probability >= 0.77) return 'medium';
  return 'low';
}

const HEALTHY_RECS: Recommendation[] = [
  {
    category: 'monitoring',
    priority: 1,
    text: 'No disease signs detected on this leaf. Keep your normal inspection routine.',
  },
  {
    category: 'prevention',
    priority: 2,
    text: 'Check neighbouring plants twice a week — early spots are easy to miss.',
  },
  {
    category: 'prevention',
    priority: 3,
    text: 'Keep spacing and drainage as they are; crowded, wet leaves invite disease.',
  },
];

function diseaseRecs(crop: string, disease: string): Recommendation[] {
  return [
    {
      category: 'treatment',
      priority: 1,
      text: `Isolate and remove visibly affected leaves/plants today. Bag them — do not compost. Photograph the patch so you can compare in 5 days.`,
    },
    {
      category: 'treatment',
      priority: 2,
      text: `Within 3 days: choose a product registered for ${disease} on ${crop} from a trusted dealer. Dose strictly by the packet label — use the Dose Calculator in this app for your land size, or confirm with your SAAO (Nearby Help).`,
    },
    {
      category: 'monitoring',
      priority: 3,
      text: 'This week: inspect the whole plot every 2 days. If spots spread to new plants, re-scan and contact your SAAO or call 16123.',
    },
  ];
}

const UNSURE_RECS: Recommendation[] = [
  {
    category: 'monitoring',
    priority: 1,
    text: 'Retake the photo: one leaf, filling the frame, in natural light, about 15 cm away. Avoid shadows and blur.',
  },
  {
    category: 'monitoring',
    priority: 2,
    text: 'If the leaf looks unusual in a way the photo may not show, photograph the underside too and scan again.',
  },
  {
    category: 'consultation',
    priority: 3,
    text: 'Still unsure? Call the Krishi Call Centre on 16123 or visit Nearby Help — a human expert can look at the plant.',
  },
];

export function diagnosisFromPrediction(
  prediction: Exclude<Prediction, { kind: 'unavailable' }>,
  ctx: { cropHint?: string; locationLabel: string },
): Diagnosis {
  const { top, top3, quality } = prediction;
  const id = `dx_live_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  const capturedAt = new Date().toISOString();
  const alternatives = top3.slice(1).map(
    (s) => `${s.disease} (${Math.round(s.probability * 100)}%)`,
  );

  if (prediction.kind === 'unsure') {
    return {
      id,
      crop: ctx.cropHint || top.crop,
      diseaseName: 'Unsure — could not identify confidently',
      diseaseScientific: null,
      confidenceBand: 'insufficient',
      confidenceScore: top.probability,
      severityPct: null,
      riskLevel: 'low',
      recommendations: UNSURE_RECS,
      capturedAt,
      location: ctx.locationLabel,
      imageHint: quality.flags.join(' · ') || 'On-device scan',
      weather: null,
      evidence: {
        visionSymptoms: quality.flags.length
          ? quality.flags
          : ['Confidence below the 0.77 safety threshold'],
        weatherFactors: ['Weather context not attached to on-device scans'],
        knowledgeMatches: alternatives.length
          ? [`Closest matches: ${alternatives.join(', ')}`]
          : [],
      },
    };
  }

  const healthy = /healthy/i.test(top.disease);
  return {
    id,
    crop: ctx.cropHint || top.crop,
    diseaseName: healthy ? 'Healthy' : top.disease,
    diseaseScientific: null,
    confidenceBand: bandFor(top.probability),
    confidenceScore: top.probability,
    severityPct: null,
    riskLevel: riskFor(top.disease, top.probability),
    recommendations: healthy ? HEALTHY_RECS : diseaseRecs(ctx.cropHint || top.crop, top.disease),
    capturedAt,
    location: ctx.locationLabel,
    imageHint: 'On-device scan · ConvNeXt-Tiny (INT8)',
    weather: null,
    evidence: {
      visionSymptoms: quality.flags.length ? quality.flags : ['Leaf pattern matched on-device'],
      weatherFactors: ['Weather context not attached to on-device scans'],
      knowledgeMatches: alternatives.length
        ? [`Also considered: ${alternatives.join(', ')}`]
        : [top.label],
    },
  };
}

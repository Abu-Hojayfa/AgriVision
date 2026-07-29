import { PipelineStage } from '../types';

/**
 * Mirrors the 7 stages of the AI Pipeline (Section 8).
 * Total run time ~6s in the demo, ~5–15s in production.
 */
export const PIPELINE_STAGES: PipelineStage[] = [
  { key: 'upload', label: 'Uploading image', durationMs: 600 },
  { key: 'quality', label: 'Checking image quality', durationMs: 700 },
  { key: 'crop', label: 'Detecting crop', durationMs: 800 },
  { key: 'disease', label: 'Identifying disease', durationMs: 1400 },
  { key: 'weather', label: 'Retrieving weather', durationMs: 900 },
  { key: 'knowledge', label: 'Matching knowledge base', durationMs: 700 },
  { key: 'ebde', label: 'Computing decision', durationMs: 600 },
];

/**
 * Simulates an SSE-style stream of stage completions.
 * Yields a stage's key when that stage finishes.
 */
export async function* runPipeline(
  signal?: AbortSignal,
): AsyncGenerator<string> {
  for (const stage of PIPELINE_STAGES) {
    if (signal?.aborted) return;
    await wait(stage.durationMs);
    yield stage.key;
  }
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

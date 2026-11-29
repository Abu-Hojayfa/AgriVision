/**
 * Inference settings for the AgriVision run2 model.
 *
 * These are the exact values from `inference_config.json` in the Kaggle
 * run output (Agri AI Run 2.0) — do not tune them here without re-running
 * the calibration in the notebook, they are what the published metrics
 * (95.9% test accuracy, ECE 0.0085) were measured with.
 */
export const INFERENCE_CONFIG = {
  /** Square input the ConvNeXt-Tiny was fine-tuned at. */
  inputSize: 224,
  /** ImageNet normalisation, applied per channel after scaling to 0–1. */
  mean: [0.485, 0.456, 0.406] as const,
  std: [0.229, 0.224, 0.225] as const,
  /** Temperature scaling fitted on the validation split (ECE 0.0655 → 0.0085). */
  temperature: 0.77517,
  /**
   * Abstention threshold on calibrated confidence. Below this the app says
   * "unsure" instead of guessing — at this threshold run2 measured ~98.1%
   * precision at ~95% coverage. It is also the only guard against
   * non-leaf photos (there is no dedicated "not a leaf" class yet).
   * Exact value from inference_config.json: 0.7699163142134161.
   */
  abstainBelow: 0.76992,
  /** Test-time augmentation from the notebook: average in a horizontal flip. */
  ttaFlip: true,
  /** Number of classes in the run2 label set. */
  numClasses: 177,
} as const;

export type InferenceConfig = typeof INFERENCE_CONFIG;

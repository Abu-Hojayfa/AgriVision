/**
 * GENERATED FILE — do not edit by hand.
 *
 * Regenerate with:  node scripts/install-model.mjs
 * after dropping `agrivision_int8.onnx` and `classes.json` (from the
 * Kaggle run output) into `assets/model/`.
 *
 * The committed default is the "not installed" state: no model asset and
 * no labels, so the app builds and runs in demo mode. Running the script
 * rewrites this file with a static require of the ONNX file (Metro can
 * only bundle assets it can see statically) and the 177 class labels
 * inlined from classes.json.
 */

/** Metro asset handle for the ONNX model, or null when not installed. */
export const MODEL_ASSET: number | null = null;

/** Class labels in model output order, or [] when not installed. */
export const CLASS_LABELS: string[] = [];

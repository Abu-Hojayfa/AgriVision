# Model files go here

The app's on-device inference code is complete, but the trained model
binary is **not in this repo** — it lives in the Kaggle run output
(Agri AI Run 2.0). Until you install it, the app runs its diagnosis flow
in demo mode and says so on the Scan screen.

## Install (one time, and again for each new model export)

1. From the Kaggle run output, copy into this folder:
   - `agrivision_int8.onnx` — the INT8 mobile export (28.3 MB).
     Not the FP32 file (111.9 MB) — too big for no accuracy gain
     (INT8 has 100% argmax agreement with FP32).
   - `classes.json` — the 177 labels, in model output order.
2. From the repo root, run:

   ```bash
   node scripts/install-model.mjs
   ```

   It validates both files and generates
   `src/model/modelBundle.generated.ts` so Metro bundles the model.
3. Rebuild as a **development build** — ONNX Runtime is a native
   module and does not run in Expo Go:

   ```bash
   npx expo run:android
   # or: eas build --profile development
   ```

Inference settings (224×224, ImageNet normalisation, temperature
T = 0.775, abstain below 0.77, flip TTA) live in
`src/model/inferenceConfig.ts` and match `inference_config.json`
from the run output.

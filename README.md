# 🌱 AgriVision

**AI-powered crop disease diagnosis for Bangladeshi farmers — photograph a leaf, get a diagnosis you can trust.**

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Model](https://img.shields.io/badge/Model-ConvNeXt--Tiny%20%C2%B7%20PyTorch-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org)
[![Test accuracy](https://img.shields.io/badge/test%20accuracy-95.9%25-2E7D32)](#-model-results-run2)
[![Field accuracy](https://img.shields.io/badge/field%20accuracy-92.9%25-2E7D32)](#-model-results-run2)
[![Classes](https://img.shields.io/badge/classes-177-555)](#-the-model)
[![Languages](https://img.shields.io/badge/UI-English%20%C2%B7%20বাংলা-555)](#-features)

AgriVision pairs a farmer-friendly mobile app with a custom-trained vision model.
The farmer picks the crop, photographs a single leaf, and the model classifies it into one of
**177 plant–disease classes** — with a calibrated confidence score, and an explicit
**"unsure" answer** instead of a guess when the photo isn't clear enough.

> **Status:** the mobile app now runs the trained model **on-device** (ONNX Runtime,
> real camera/gallery input, calibrated abstention, results saved to history).
> `classes.json` + `inference_config.json` from the run output are committed in
> `assets/model/`, and the bundle wiring is generated — the one remaining step
> is committing the `agrivision_int8.onnx` binary itself into `assets/model/`
> (see [assets/model/README.md](assets/model/README.md)); add it before
> building, since the generated bundle references it.
> Real inference needs a development build — ONNX Runtime is a native module
> and does not run in Expo Go.
>
> **Design & honesty pass:** light/dark themes that follow the phone by
> default (user can override in Settings), a one-tap EN/বাংলা switch on Home,
> an About screen with the full disclaimer, and no placeholder content —
> the demo farmer, demo diagnoses, fake alerts and simulated chat are gone.
> Profile, Home stats and History show only the farmer's own real data;
> the Ask tab is a curated offline field guide, and Outbreak Alerts became
> a Seasonal Watch computed from the crop calendar.

---

## 📑 Contents

- [Why AgriVision](#-why-agrivision)
- [Features](#-features)
- [How it works](#-how-it-works)
- [The model](#-the-model)
- [Model results (run2)](#-model-results-run2)
- [Tech stack](#-tech-stack)
- [Getting started](#-getting-started)
- [Project structure](#-project-structure)
- [Roadmap](#-roadmap)
- [Limitations & responsible use](#-limitations--responsible-use)
- [License](#-license)

---

## 🌾 Why AgriVision

Plant disease is one of the largest avoidable causes of crop loss, and the farmers most
exposed to it are often the furthest from an agronomist. Most plant-disease models are
trained on lab photos (clean leaf, white background) and quietly fail in a real field.

AgriVision is built the other way around:

- **Bangladesh first** — 44,952 of the training images come from 8 local Bangladeshi
  sources (rice, mango, guava, corn and more), not just global lab datasets.
- **Field photos count** — accuracy is reported separately for field vs. lab images, and
  near-duplicate leakage between train/test is removed with perceptual hashing.
- **Honest confidence** — probabilities are temperature-calibrated, and below a validated
  threshold the model abstains ("unsure — retake or ask an expert") rather than guessing.

---

## ✨ Features

**In the app today**

- 📸 Guided leaf-scan flow with capture tips and crop selection
- 🩺 Animated 7-stage diagnosis pipeline (upload → quality → crop → disease → weather →
  knowledge → decision)
- 📊 Diagnosis result with confidence band, severity, risk level and step-by-step
  recommendations, backed by an evidence view (vision symptoms · weather factors ·
  knowledge matches)
- 🌦️ Live agricultural weather from the **NASA POWER** API (temperature, humidity,
  rainfall, wind)
- 🗂️ Diagnosis history
- 🌐 Full **English / বাংলা (Bangla)** interface, including a bundled Noto Sans Bengali font
- 🎨 Light & dark themes with a custom design-token system
- 💬 "Ask" assistant screen and farmer profile/settings

**In the model today**

- 177-class leaf disease classifier, trained from scratch on Kaggle (see below)
- Calibrated confidence (temperature scaling) + a validated abstention threshold
- Mobile-ready **INT8 ONNX export (28 MB)** with 100% argmax agreement vs. the FP32 model

---

## 🔄 How it works

```mermaid
flowchart LR
    A["📷 Farmer photographs<br/>a single leaf"] --> B["Crop selected<br/>(crop-known mode)"]
    B --> C["ConvNeXt-Tiny<br/>177 classes · 224×224"]
    C --> D{"Calibrated<br/>confidence ≥ 0.77?"}
    D -- "Yes" --> E["✅ Diagnosis<br/>disease · severity · advice"]
    D -- "No" --> F["🤔 'Unsure'<br/>retake photo / consult expert"]
    G["🌦️ NASA POWER<br/>weather context"] -.-> E
```

Asking the farmer for the crop first is deliberate: in **crop-known mode** the model's
macro-F1 rises from 0.847 → **0.908** overall, and to **0.932** on the 19 target crops.

### The 7-stage diagnosis pipeline (in the app)

When the model is installed, the disease stage runs the real ConvNeXt-Tiny
on-device while the stages animate; when it isn't, the same screens run with
demo data and say so. The on-device path lives in `src/model/`:
preprocessing (224×224 resize, JPEG decode, ImageNet normalisation),
temperature-scaled softmax (T = 0.775), horizontal-flip TTA, crop-known
restriction when the farmer selected the crop, and abstention below 0.77.

| # | Stage | What happens |
|---|-------|--------------|
| 1 | Upload | Photo leaves the device (or is processed on-device in the target design) |
| 2 | Quality check | Blur / lighting / framing checks before inference |
| 3 | Crop detection | Crop identified — or confirmed against the farmer's selection |
| 4 | Disease identification | ConvNeXt-Tiny classifies the leaf |
| 5 | Weather retrieval | NASA POWER weather for the field's location |
| 6 | Knowledge match | Disease matched to treatment knowledge |
| 7 | Decision | Evidence combined into a diagnosis + recommendations |

---

## 🧠 The model

| | |
|---|---|
| **Architecture** | ConvNeXt-Tiny (`convnext_tiny.fb_in22k_ft_in1k`), fine-tuned |
| **Framework** | PyTorch 2.11 + timm 1.0.30 |
| **Task** | Single-label classification of one leaf photo → 177 `plant__state` classes |
| **Training data** | **157,001 images** merged from 14 sources (PlantVillage, PlantDoc, PlantSeg, Cassava, PP2021, OLID + 8 Bangladeshi sets incl. Dhan-Shomadhan rice and Mango Leaf BD) |
| **Splits** | Train 117,273 · Val 14,381 · Test 14,276 |
| **Leakage control** | 64-bit perceptual hashing — val/test images within Hamming distance 4 of a train image (incl. rotations) removed; local sets split by near-duplicate cluster |
| **Training** | 14 epochs on Kaggle T4 ×2 (~6.3 h) · batch 96 · AdamW (backbone lr 1e-4 / head 1e-3) · cosine schedule · label smoothing 0.1 · EMA 0.999 · best epoch 13 |
| **Calibration** | Temperature scaling, T = 0.775 → ECE 0.0655 → **0.0085** |
| **Abstention** | Below confidence **0.770**, answer "unsure" (threshold fit on val for ≥ 98% precision) |
| **Exports** | `best.pt` (111.9 MB) · `agrivision.onnx` FP32 (111.9 MB) · **`agrivision_int8.onnx` (28.3 MB, recommended for mobile)** · `classes.json` · `inference_config.json` |

Training code, logs, model card and data card:
**[Kaggle — Agri AI Run 2.0](https://www.kaggle.com/code/khatmenubuwwat/agri-ai-run-2-0)**

**Target crops (19):** rice, mango, guava, banana, tomato, potato, eggplant, cucumber,
bitter gourd, bottle gourd, cauliflower, cabbage, corn, wheat, garlic, ginger, bean,
carrot, pepper.

---

## 📈 Model results (run2)

Held-out test set, n = 14,276. These are the run2 numbers from `test_metrics.json` /
`MODEL_CARD.md` in the Kaggle output — not the earlier run quoted in the notebook text.

| Metric | Result |
|---|---|
| Accuracy | **95.90%** (95% CI 95.61–96.25) |
| Macro-F1 | 0.847 |
| Top-5 accuracy | 99.66% |
| Field photos (n = 7,417) | **92.92%** |
| Lab photos (n = 6,508) | 99.66% |
| Target crops only (n = 8,656) | 97.45% acc · 0.888 macro-F1 |
| Target crops, crop-known | **97.98% acc · 0.932 macro-F1** |
| At the abstention threshold | 98.1% precision on ~95% coverage |
| Robustness (blur / dark / noise / JPEG / low-res) | worst drop 3.1 pts vs. clean |

**Honest note:** run2 narrowly misses one of its own release gates — macro-F1 0.847 vs. a
0.85 target (all other gates pass: field accuracy, calibration, novelty-split accuracy,
target-crop macro-F1). Rare classes with only a handful of test images are the main drag;
see [Limitations](#-limitations--responsible-use).

---

## 🛠️ Tech stack

**Mobile app (this repo)**

- Expo SDK 54 · React Native 0.81 · React 19 · TypeScript (strict)
- Expo Router (file-based navigation, typed routes)
- NativeWind 4 + Tailwind CSS 3 (design tokens in `src/theme`)
- NASA POWER API for weather context

**Model**

- PyTorch + timm · ConvNeXt-Tiny · ONNX (FP32 + INT8) for deployment
- Trained on Kaggle (2× T4)

**Planned**

- FastAPI backend for accounts, sync and knowledge content

---

## 🚀 Getting started

> No backend or model file is needed to explore the UI — without the model
> file the diagnosis flow runs in demo mode. For real on-device diagnosis,
> install the model (next paragraph) and use a development build instead
> of Expo Go.

```bash
git clone https://github.com/Abu-Hojayfa/AgriVision.git
cd AgriVision
npm install
npx expo start
```

Then press `a` for Android, `i` for iOS, or scan the QR code with Expo Go.

**Real on-device diagnosis**

```bash
# 1. Copy agrivision_int8.onnx + classes.json from the Kaggle run
#    output into assets/model/
# 2. Wire them into the bundle:
node scripts/install-model.mjs
# 3. Development build (ONNX Runtime is native; Expo Go can't run it):
npx expo run:android
```

**Checks**

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
```

**Using the trained model** (outside the app, e.g. in Python):

```python
import onnxruntime as ort, json
session = ort.InferenceSession("agrivision_int8.onnx")
classes = json.load(open("classes.json"))   # 177 labels, from the Kaggle run output
# Preprocess: resize to 224×224, normalise with ImageNet mean/std,
# apply temperature T = 0.775 to logits, abstain below 0.770 confidence.
# Exact settings: inference_config.json in the Kaggle run output.
```

---

## 📂 Project structure

```text
app/                  Expo Router routes
  (tabs)/             Home · Ask · History · Profile
  scan.tsx            Leaf scan flow
  diagnosis/          Progress + result screens
src/
  components/         UI kit (buttons, pills, badges) + diagnosis cards & indicators
  data/               Demo diagnoses + pipeline stages
  i18n/               English & Bangla strings, I18nContext
  lib/                NASA POWER client, location, formatting, on-device store
  model/              On-device inference: config, preprocessing, ONNX session,
                      prediction → diagnosis mapping, generated model bundle
  providers/          Theme + i18n + font loading
  screens/            Screen implementations
  theme/              Design tokens: palettes, typography, spacing
assets/images/        App icon, hero and placeholder imagery
assets/model/         Trained model files go here (not in repo — see its README)
scripts/              install-model.mjs: validates + bundles the model files
```

---

## 🗺️ Roadmap

**v1.0 — real diagnosis**
- [x] On-device inference: bundle `agrivision_int8.onnx` + `classes.json`, run with
      ONNX Runtime — works offline in the field (model files installed separately,
      see `assets/model/README.md`)
- [x] Real camera + gallery input (`expo-image-picker`) replacing the
      demo viewfinder
- [x] Abstention UX: below-threshold results show "unsure" with retake guidance
- [x] Persist real diagnosis history (AsyncStorage, merged into History/Home)

**v1.1 — trust & reach**
- [ ] More training data for rare classes to clear the macro-F1 ≥ 0.85 release gate
- [ ] A dedicated "not a leaf" check so non-leaf photos are rejected cleanly
- [ ] Voice symptom input (Bangla) alongside the photo
- [ ] FastAPI backend: accounts, history sync, updatable treatment knowledge

**v2.0 — beyond a single leaf**
- [ ] Pest and nutrient-deficiency detection
- [ ] Disease-outbreak forecasting from weather + diagnosis history

---

## ⚠️ Limitations & responsible use

- AgriVision is **decision support, not a replacement for an agronomist**, and must not be
  used as the sole basis for pesticide dosing.
- Training data is still lab-heavy; field accuracy (92.9%) is the number to trust for real
  farm photos.
- 37 of the 177 classes have fewer than 10 validation/test images — treat rare-class
  results with extra caution. Labels have not been re-verified by plant pathologists.
- There is no dedicated "not a leaf" class yet; the abstention threshold is the guard.
- The merged dataset combines 14 sources under different licences (several CC BY /
  CC BY-NC) — verify each original licence before commercial use or redistribution.

---

## 📄 License

MIT — see [LICENSE](LICENSE).

Built for the farmers of Bangladesh 🇧🇩

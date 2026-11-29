import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { INFERENCE_CONFIG } from './inferenceConfig';

// jpeg-js is a pure-JS decoder — it runs identically in Expo Go, dev
// builds and on web, which keeps preprocessing testable everywhere.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { decode: decodeJpeg } = require('jpeg-js');

export interface PreprocessedImage {
  /** CHW Float32 tensor data, length 3 × 224 × 224, ImageNet-normalised. */
  tensor: Float32Array;
  width: number;
  height: number;
  quality: ImageQuality;
}

export interface ImageQuality {
  /** Fraction of pixels that read as green vegetation (0–1). */
  greenRatio: number;
  /** Mean brightness 0–1. Very low/high suggests a bad exposure. */
  brightness: number;
  /** Rough sharpness proxy: mean absolute horizontal gradient (0–1). */
  sharpness: number;
  /** Human-readable flags, e.g. 'very little green — may not be a leaf'. */
  flags: string[];
}

const SIZE = INFERENCE_CONFIG.inputSize;

/** Base64 → bytes without Buffer/atob (Hermes-safe). */
function base64ToBytes(b64: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) lookup[chars.charCodeAt(i)] = i;
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array((clean.length / 4) * 3 - padding);
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = lookup[clean.charCodeAt(i)];
    const b = lookup[clean.charCodeAt(i + 1)];
    const c = lookup[clean.charCodeAt(i + 2)];
    const d = lookup[clean.charCodeAt(i + 3)];
    bytes[o++] = (a << 2) | (b >> 4);
    if (o < bytes.length) bytes[o++] = ((b & 15) << 4) | (c >> 2);
    if (o < bytes.length) bytes[o++] = ((c & 3) << 6) | d;
  }
  return bytes;
}

async function resizeToTensorSource(
  imageUri: string,
  flipHorizontal: boolean,
): Promise<string> {
  const ctx = ImageManipulator.manipulate(imageUri).resize({
    width: SIZE,
    height: SIZE,
  });
  if (flipHorizontal) ctx.flip('horizontal');
  const ref = await ctx.renderAsync();
  const saved = await ref.saveAsync({
    format: SaveFormat.JPEG,
    compress: 1,
    base64: true,
  });
  if (!saved.base64) throw new Error('Image resize produced no data');
  return saved.base64;
}

function rgbaToTensorAndQuality(rgba: Uint8Array, width: number, height: number): PreprocessedImage {
  const { mean, std } = INFERENCE_CONFIG;
  const plane = width * height;
  const tensor = new Float32Array(3 * plane);
  let green = 0;
  let brightnessSum = 0;
  let gradientSum = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = y * width + x;
      const src = px * 4;
      const r = rgba[src] / 255;
      const g = rgba[src + 1] / 255;
      const b = rgba[src + 2] / 255;
      tensor[px] = (r - mean[0]) / std[0];
      tensor[plane + px] = (g - mean[1]) / std[1];
      tensor[2 * plane + px] = (b - mean[2]) / std[2];

      // Vegetation heuristic: green clearly dominant over red and blue.
      if (g > r * 1.08 && g > b * 1.08 && g > 0.15) green++;
      brightnessSum += (r + g + b) / 3;
      if (x > 0) gradientSum += Math.abs(r - rgba[src - 4] / 255);
    }
  }

  const greenRatio = green / plane;
  const brightness = brightnessSum / plane;
  const sharpness = gradientSum / plane;
  const flags: string[] = [];
  if (greenRatio < 0.08) flags.push('Very little green in frame — this may not be a leaf');
  if (brightness < 0.18) flags.push('Photo looks very dark');
  if (brightness > 0.9) flags.push('Photo looks washed out');
  if (sharpness < 0.015) flags.push('Photo looks blurry');

  return {
    tensor,
    width,
    height,
    quality: { greenRatio, brightness, sharpness, flags },
  };
}

/**
 * Resize a photo to 224×224 and convert it to the model's input tensor.
 * With `flipHorizontal`, returns the TTA (test-time augmentation) view.
 */
export async function preprocessImage(
  imageUri: string,
  opts?: { flipHorizontal?: boolean },
): Promise<PreprocessedImage> {
  const base64 = await resizeToTensorSource(imageUri, opts?.flipHorizontal ?? false);
  const decoded = decodeJpeg(base64ToBytes(base64), { useTArray: true });
  if (!decoded?.data) throw new Error('Could not decode the photo');
  return rgbaToTensorAndQuality(
    decoded.data as Uint8Array,
    decoded.width,
    decoded.height,
  );
}

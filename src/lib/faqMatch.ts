/**
 * FAQ intent matching for voice (and any free-text) input on the Ask tab.
 *
 * The speech recognizer's transcript — especially for dialect speech — will
 * rarely match a guide question word-for-word, so matching is keyword +
 * token-overlap scoring against BOTH language versions of every question,
 * plus a hand-built bilingual keyword set per entry. This is deliberately
 * simple and inspectable: a closed set of 8 questions does not need an ML
 * classifier, and a farmer can be shown *what was heard* when it fails.
 *
 * Returns the best entry only when the score clears a threshold and beats
 * the runner-up; otherwise null, so the UI can say "no clear match"
 * honestly instead of opening a random answer.
 */

import { FAQ, type FaqEntry } from '@/data/faq';

/** Bilingual keyword stems per FAQ id. Bangla stems are substrings, so
 *  inflected forms (ছড়ায় / ছড়ানো) both hit. */
const KEYWORDS: Record<string, string[]> = {
  'yellow-tomato': [
    'tomato', 'yellow', 'leaves', 'leaf',
    'টমেটো', 'হলুদ', 'পাতা',
  ],
  'spray-before-rain': [
    'spray', 'rain', 'fungicide', 'before rain',
    'স্প্রে', 'বৃষ্টি', 'ছত্রাকনাশক',
  ],
  'copper-timing': [
    'copper', 'when', 'time', 'apply',
    'কপার', 'কখন', 'সময়', 'প্রয়োগ',
  ],
  'early-blight-spread': [
    'early blight', 'spread', 'fast', 'how fast',
    'আর্লি ব্লাইট', 'ব্লাইট', 'ছড়া', 'দ্রুত', 'কত দ্রুত',
  ],
  'mixing-products': [
    'mix', 'mixing', 'tank', 'fertiliser', 'fertilizer', 'fungicide',
    'মিশিয়ে', 'মেশা', 'মিশ্র', 'সার', 'ছত্রাকনাশক',
  ],
  'app-unsure': [
    'unsure', 'not sure', 'app said', 'app',
    'নিশ্চিত নয়', 'অনিশ্চিত', 'অ্যাপ', 'বলল',
  ],
  'scout-frequency': [
    'how often', 'check', 'field', 'scout', 'week',
    'কত ঘন', 'কতবার', 'পরীক্ষা', 'জমি', 'মাঠ', 'সপ্তাহ',
  ],
  'fertiliser-or-disease': [
    'deficiency', 'nutrient', 'difference', 'disease or', 'tell',
    'ঘাটতি', 'পুষ্টি', 'পার্থক্য', 'রোগ', 'বুঝব',
  ],
};

const STOPWORDS = new Set([
  // English question filler
  'why', 'are', 'my', 'is', 'it', 'the', 'a', 'an', 'of', 'to', 'i', 'do',
  'does', 'can', 'what', 'how', 'should', 'me', 'from',
  // Bangla question filler
  'আমার', 'কি', 'কী', 'কেন', 'হচ্ছে', 'করা', 'করব', 'হয়', 'আছে', 'একটি', 'এই',
]);

export function normalizeText(raw: string): string {
  return raw
    .normalize('NFC')
    .toLowerCase()
    // Strip punctuation (Latin + Bengali danda) but keep letters/digits/spaces.
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function contentTokens(normalized: string): string[] {
  return normalized.split(' ').filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

export interface FaqMatch {
  entry: FaqEntry;
  score: number;
  runnerUpScore: number;
}

export function matchFaq(transcript: string): FaqMatch | null {
  const norm = normalizeText(transcript);
  if (!norm) return null;
  const tokens = new Set(contentTokens(norm));

  const scored = FAQ.map((entry) => {
    let score = 0;
    for (const kw of KEYWORDS[entry.id] ?? []) {
      if (norm.includes(normalizeText(kw))) score += 2;
    }
    // Token overlap with the written questions (both languages).
    const qTokens = new Set([
      ...contentTokens(normalizeText(entry.q.en)),
      ...contentTokens(normalizeText(entry.q.bn)),
    ]);
    for (const tok of tokens) {
      if (qTokens.has(tok)) score += 1;
    }
    return { entry, score };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  const runnerUp = scored[1];
  if (!best || best.score < 3) return null;
  if (runnerUp && runnerUp.score >= best.score) return null; // tie — no clear intent
  return { entry: best.entry, score: best.score, runnerUpScore: runnerUp?.score ?? 0 };
}

/**
 * Match against several recognizer alternatives. Android's recognizer
 * returns up to 5 candidate transcripts; the top one is often the most
 * garbled for dialect speech, while a lower alternative may match the
 * guide cleanly. Returns the highest-scoring match and the transcript
 * that produced it (so the UI shows the farmer the version that matched).
 */
export function matchFaqBest(
  transcripts: string[],
): { match: FaqMatch; transcript: string } | null {
  let best: { match: FaqMatch; transcript: string } | null = null;
  for (const text of transcripts) {
    const match = matchFaq(text);
    if (match && (!best || match.score > best.match.score)) {
      best = { match, transcript: text };
    }
  }
  return best;
}

/**
 * Vocabulary handed to the speech recognizer as contextual biasing
 * strings (Android API 33+ EXTRA_BIASING_STRINGS; iOS contextualStrings).
 * Biasing toward the guide's own crop/disease vocabulary measurably
 * improves short, noisy utterances — the recognizer prefers words it
 * has been told to expect.
 */
export function voiceBiasStrings(): string[] {
  const out = new Set<string>();
  for (const words of Object.values(KEYWORDS)) {
    for (const w of words) out.add(w);
  }
  for (const entry of FAQ) {
    out.add(entry.q.bn);
    out.add(entry.q.en);
  }
  return [...out];
}

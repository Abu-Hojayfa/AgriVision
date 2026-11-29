import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Diagnosis } from '../types';

/**
 * On-device store for the farmer's own records: diary entries, damage
 * reports and diagnosis follow-ups. Everything lives in AsyncStorage —
 * no account, no network, works in the field. One JSON array per kind.
 */

export interface DiaryEntry {
  id: string;
  kind: 'cost' | 'spray' | 'harvest' | 'note';
  title: string;
  amountBdt: number | null;
  createdAt: string; // ISO
}

export interface DamageReport {
  id: string;
  crop: string;
  cause: 'flood' | 'cyclone' | 'drought' | 'pest' | 'other';
  landDecimal: number;
  note: string;
  createdAt: string; // ISO
}

export interface FollowUp {
  id: string;
  diagnosisId: string;
  label: string; // e.g. "Tomato — Early Blight"
  dueAt: string; // ISO
  done: boolean;
}

const KEYS = {
  diary: '@agrivision/diary',
  damage: '@agrivision/damage-reports',
  followUps: '@agrivision/follow-ups',
  diagnoses: '@agrivision/diagnoses',
  profile: '@agrivision/profile',
  prefs: '@agrivision/prefs',
} as const;

// ── User profile (the farmer's own details — entered by them, never demo data) ──
export interface UserProfile {
  name: string;
  district: string;
  crops: string[]; // crops the farmer grows, chosen by them
}

const EMPTY_PROFILE: UserProfile = { name: '', district: '', crops: [] };

export async function getProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.profile);
    if (!raw) return { ...EMPTY_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      district: typeof parsed?.district === 'string' ? parsed.district : '',
      crops: Array.isArray(parsed?.crops) ? parsed.crops.filter((c: unknown) => typeof c === 'string') : [],
    };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

// ── App preferences (real toggles only — every switch must do something) ──
export interface AppPrefs {
  followUpReminders: boolean;
  /** True once the farmer has completed (or skipped) first-run setup. */
  onboarded: boolean;
}

const DEFAULT_PREFS: AppPrefs = { followUpReminders: true, onboarded: false };

export async function getPrefs(): Promise<AppPrefs> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.prefs);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      followUpReminders:
        typeof parsed?.followUpReminders === 'boolean' ? parsed.followUpReminders : true,
      onboarded: typeof parsed?.onboarded === 'boolean' ? parsed.onboarded : false,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export async function savePrefs(prefs: AppPrefs): Promise<void> {
  await AsyncStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
}

async function readAll<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeAll<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// ── Diary ────────────────────────────────────────────────────────────
export async function listDiary(): Promise<DiaryEntry[]> {
  const items = await readAll<DiaryEntry>(KEYS.diary);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addDiary(entry: Omit<DiaryEntry, 'id' | 'createdAt'>): Promise<DiaryEntry> {
  const full: DiaryEntry = { ...entry, id: newId('de'), createdAt: new Date().toISOString() };
  const items = await readAll<DiaryEntry>(KEYS.diary);
  await writeAll(KEYS.diary, [full, ...items]);
  return full;
}

export async function removeDiary(id: string): Promise<void> {
  const items = await readAll<DiaryEntry>(KEYS.diary);
  await writeAll(KEYS.diary, items.filter((i) => i.id !== id));
}

// ── Damage reports ───────────────────────────────────────────────────
export async function listDamageReports(): Promise<DamageReport[]> {
  const items = await readAll<DamageReport>(KEYS.damage);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addDamageReport(
  report: Omit<DamageReport, 'id' | 'createdAt'>,
): Promise<DamageReport> {
  const full: DamageReport = { ...report, id: newId('dr'), createdAt: new Date().toISOString() };
  const items = await readAll<DamageReport>(KEYS.damage);
  await writeAll(KEYS.damage, [full, ...items]);
  return full;
}

// ── Follow-ups ───────────────────────────────────────────────────────
export async function listFollowUps(): Promise<FollowUp[]> {
  const items = await readAll<FollowUp>(KEYS.followUps);
  return items.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

export async function addFollowUp(
  diagnosisId: string,
  label: string,
  daysFromNow: number,
): Promise<FollowUp> {
  const due = new Date();
  due.setDate(due.getDate() + daysFromNow);
  const full: FollowUp = {
    id: newId('fu'),
    diagnosisId,
    label,
    dueAt: due.toISOString(),
    done: false,
  };
  const items = await readAll<FollowUp>(KEYS.followUps);
  await writeAll(KEYS.followUps, [...items, full]);
  return full;
}

export async function completeFollowUp(id: string): Promise<void> {
  const items = await readAll<FollowUp>(KEYS.followUps);
  await writeAll(
    KEYS.followUps,
    items.map((i) => (i.id === id ? { ...i, done: true } : i)),
  );
}

// ── Live diagnoses (real on-device model results) ────────────────────
export async function saveDiagnosis(diagnosis: Diagnosis): Promise<Diagnosis> {
  const items = await readAll<Diagnosis>(KEYS.diagnoses);
  await writeAll(KEYS.diagnoses, [
    diagnosis,
    ...items.filter((d) => d.id !== diagnosis.id),
  ]);
  return diagnosis;
}

export async function listLiveDiagnoses(): Promise<Diagnosis[]> {
  const items = await readAll<Diagnosis>(KEYS.diagnoses);
  return items.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
}

export async function getLiveDiagnosis(id: string): Promise<Diagnosis | undefined> {
  const items = await readAll<Diagnosis>(KEYS.diagnoses);
  return items.find((d) => d.id === id);
}

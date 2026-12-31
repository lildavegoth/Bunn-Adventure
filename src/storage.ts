import type {
  AnalogPosition,
  AudioSettings,
  DailyQuest,
  DevFlags,
  GraphicsSettings,
  ItemId,
  SaveData,
} from './types';
import { deleteState, saveState } from '@pillowfort/web-kit/platform';

const SAVE_KEY = 'burrow_lantern_save_v1';
const SETTINGS_KEY = 'burrow_lantern_settings_v1';
const GRAPHICS_KEY = 'burrow_lantern_graphics_v1';
const BEST_KEY = 'burrow_lantern_best_v1';
const DEV_KEY = 'burrow_lantern_dev_v1';
const TUTORIAL_KEY = 'burrow_lantern_tutorial_v1';
const COLLECTIONS_KEY = 'burrow_lantern_collections_v1';
const ANALOG_POS_KEY = 'burrow_lantern_analog_pos_v1';
const DAILY_QUEST_RESET_KEY = 'burrow_lantern_daily_quest_wib_key_v1';
const DAILY_QUEST_DATA_KEY = 'burrow_lantern_daily_quest_data_v1';

export interface BestRecord {
  bestDay: number;
  bestScore: number;
}

function lsGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function lsSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota/sandbox errors
  }
}

function lsRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function hasSavedGame(): boolean {
  const raw = lsGet(SAVE_KEY);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return Boolean(parsed && typeof parsed === 'object' && Number.isFinite(parsed.px));
  } catch {
    return false;
  }
}

export function loadSavedGame(): SaveData | null {
  const raw = lsGet(SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || typeof parsed !== 'object' || !Number.isFinite(parsed.px)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeSavedGame(data: SaveData): void {
  const json = JSON.stringify(data);
  lsSet(SAVE_KEY, json);
  saveState(SAVE_KEY, data).catch(() => {});
}

export function clearSavedGame(): void {
  lsRemove(SAVE_KEY);
  deleteState(SAVE_KEY).catch(() => {});
}

export function loadAudioSettings(): AudioSettings {
  const raw = lsGet(SETTINGS_KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw) as Partial<AudioSettings>;
      return {
        musicEnabled: p.musicEnabled !== false,
        sfxEnabled: p.sfxEnabled !== false,
      };
    } catch {
      // fall through
    }
  }
  return { musicEnabled: true, sfxEnabled: true };
}

export function writeAudioSettings(settings: AudioSettings): void {
  lsSet(SETTINGS_KEY, JSON.stringify(settings));
  saveState(SETTINGS_KEY, settings).catch(() => {});
}

export function loadGraphicsSettings(): GraphicsSettings {
  const raw = lsGet(GRAPHICS_KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw) as Partial<GraphicsSettings>;
      return {
        quality: p.quality === 'low' ? 'low' : 'high',
        noCharacterShadow: Boolean(p.noCharacterShadow),
        outlineIndicator: p.outlineIndicator === true,
      };
    } catch {
      // fall through
    }
  }
  return { quality: 'high', noCharacterShadow: false, outlineIndicator: false };
}

export function writeGraphicsSettings(settings: GraphicsSettings): void {
  lsSet(GRAPHICS_KEY, JSON.stringify(settings));
  saveState(GRAPHICS_KEY, settings).catch(() => {});
}

export function loadDevFlags(): DevFlags {
  const raw = lsGet(DEV_KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw) as Partial<DevFlags>;
      return {
        unlocked: Boolean(p.unlocked),
        godMode: Boolean(p.godMode),
        ignoredByMonsters: Boolean(p.ignoredByMonsters),
        fly: Boolean(p.fly),
        freeCrafting: Boolean(p.freeCrafting),
        infiniteFadeCoins: Boolean(p.infiniteFadeCoins),
        timeSpeed: Boolean(p.timeSpeed),
        alwaysDay: Boolean(p.alwaysDay),
        loggingEnabled: p.loggingEnabled !== false,
      };
    } catch {
      // fall through
    }
  }
  return {
    unlocked: false,
    godMode: false,
    ignoredByMonsters: false,
    fly: false,
    freeCrafting: false,
    infiniteFadeCoins: false,
    timeSpeed: false,
    alwaysDay: false,
    loggingEnabled: true,
  };
}

export function writeDevFlags(flags: DevFlags): void {
  lsSet(DEV_KEY, JSON.stringify(flags));
  saveState(DEV_KEY, flags).catch(() => {});
}

export function loadBestRecord(): BestRecord {
  const raw = lsGet(BEST_KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw) as Partial<BestRecord>;
      return {
        bestDay: Number.isFinite(p.bestDay) ? Math.max(1, p.bestDay!) : 1,
        bestScore: Number.isFinite(p.bestScore) ? Math.max(0, p.bestScore!) : 0,
      };
    } catch {
      // fall through
    }
  }
  return { bestDay: 1, bestScore: 0 };
}

export function writeBestRecord(rec: BestRecord): void {
  lsSet(BEST_KEY, JSON.stringify(rec));
  saveState(BEST_KEY, rec).catch(() => {});
}

export function hasTutorialCompleted(): boolean {
  return lsGet(TUTORIAL_KEY) === '1';
}

export function writeTutorialCompleted(done: boolean): void {
  if (done) {
    lsSet(TUTORIAL_KEY, '1');
    saveState(TUTORIAL_KEY, true).catch(() => {});
  } else {
    lsRemove(TUTORIAL_KEY);
    deleteState(TUTORIAL_KEY).catch(() => {});
  }
}

export function loadRegisteredCollections(): ItemId[] {
  const raw = lsGet(COLLECTIONS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is ItemId => typeof v === 'string');
    }
  } catch {
    // fall through
  }
  return [];
}

export function writeRegisteredCollections(items: ItemId[]): void {
  lsSet(COLLECTIONS_KEY, JSON.stringify(items));
  saveState(COLLECTIONS_KEY, items).catch(() => {});
}

export function loadAnalogPosition(): AnalogPosition | null {
  const raw = lsGet(ANALOG_POS_KEY);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<AnalogPosition>;
    if (
      p &&
      typeof p === 'object' &&
      Number.isFinite(p.xRatio) &&
      Number.isFinite(p.yRatio) &&
      p.xRatio! > 0 &&
      p.xRatio! < 0.5 &&
      p.yRatio! > 0 &&
      p.yRatio! < 1
    ) {
      return { xRatio: p.xRatio!, yRatio: p.yRatio! };
    }
  } catch {
    // ignore malformed storage entry
  }
  return null;
}

export function writeAnalogPosition(pos: AnalogPosition | null): void {
  if (!pos) {
    lsRemove(ANALOG_POS_KEY);
    deleteState(ANALOG_POS_KEY).catch(() => {});
    return;
  }
  lsSet(ANALOG_POS_KEY, JSON.stringify(pos));
  saveState(ANALOG_POS_KEY, pos).catch(() => {});
}

export function getDailyQuestWibKey(nowMs = Date.now()): string {
  // Jakarta WIB is UTC+7; Daily Quests reset at 06:00 WIB (= 23:00 UTC previous day).
  // Shifting by +7h - 6h = +1h maps 06:00 WIB to 00:00 UTC of that calendar date.
  const shifted = new Date(nowMs + (7 - 6) * 3600 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadDailyQuestResetKey(): string | null {
  const raw = lsGet(DAILY_QUEST_RESET_KEY);
  return raw && raw.length >= 8 ? raw : null;
}

export function writeDailyQuestResetKey(key: string): void {
  lsSet(DAILY_QUEST_RESET_KEY, key);
  saveState(DAILY_QUEST_RESET_KEY, key).catch(() => {});
}

export function loadStoredDailyQuests(): { resetKey: string; quests: DailyQuest[] } | null {
  const raw = lsGet(DAILY_QUEST_DATA_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { resetKey?: string; quests?: DailyQuest[] };
    if (parsed && typeof parsed.resetKey === 'string' && Array.isArray(parsed.quests)) {
      return { resetKey: parsed.resetKey, quests: parsed.quests };
    }
  } catch {
    // ignore malformed storage entry
  }
  return null;
}

export function writeStoredDailyQuests(resetKey: string, quests: DailyQuest[]): void {
  const payload = { resetKey, quests };
  lsSet(DAILY_QUEST_DATA_KEY, JSON.stringify(payload));
  saveState(DAILY_QUEST_DATA_KEY, payload).catch(() => {});
}

export function resetAllGameData(): void {
  lsRemove(SAVE_KEY);
  lsRemove(BEST_KEY);
  lsRemove(TUTORIAL_KEY);
  lsRemove(COLLECTIONS_KEY);
  lsRemove(DAILY_QUEST_RESET_KEY);
  lsRemove(DAILY_QUEST_DATA_KEY);
  lsRemove('burrow_best_record');
  deleteState(SAVE_KEY).catch(() => {});
  deleteState(BEST_KEY).catch(() => {});
  deleteState(TUTORIAL_KEY).catch(() => {});
  deleteState(COLLECTIONS_KEY).catch(() => {});
  deleteState(DAILY_QUEST_RESET_KEY).catch(() => {});
  deleteState(DAILY_QUEST_DATA_KEY).catch(() => {});
  deleteState('burrow_best_record').catch(() => {});
}

const BACKUP_KEYS = [
  SAVE_KEY,
  SETTINGS_KEY,
  GRAPHICS_KEY,
  BEST_KEY,
  DEV_KEY,
  TUTORIAL_KEY,
  COLLECTIONS_KEY,
  ANALOG_POS_KEY,
  DAILY_QUEST_RESET_KEY,
  DAILY_QUEST_DATA_KEY,
  'burrow_best_record',
] as const;

export function getTodayLocalDateString(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportBackupData(): { filename: string; json: string; dateStr: string } {
  const dateStr = getTodayLocalDateString();
  const data: Record<string, string> = {};
  try {
    for (const k of BACKUP_KEYS) {
      const val = window.localStorage.getItem(k);
      if (val !== null) {
        data[k] = val;
      }
    }
    // Also capture any extra burrow_lantern_* keys
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith('burrow_lantern_') || k === 'burrow_best_record') && !(k in data)) {
        const val = window.localStorage.getItem(k);
        if (val !== null) data[k] = val;
      }
    }
  } catch {
    // ignore storage access errors
  }

  const payload = {
    app: 'Bunn Adventure',
    version: 1,
    date: dateStr,
    exportedAt: new Date().toISOString(),
    data,
  };

  return {
    filename: `Bunn Adventure Backup ${dateStr}.json`,
    json: JSON.stringify(payload, null, 2),
    dateStr,
  };
}

export function importBackupData(rawJson: string): {
  ok: boolean;
  error?: string;
  restoredKeys: number;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON backup file.', restoredKeys: 0 };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup file format is invalid.', restoredKeys: 0 };
  }

  const obj = parsed as Record<string, unknown>;
  const dataMap =
    obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : obj;

  const validEntries: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(dataMap)) {
    if (!(k.startsWith('burrow_lantern_') || k === 'burrow_best_record')) continue;
    if (typeof v === 'string') {
      validEntries.push([k, v]);
    } else if (v !== null && v !== undefined) {
      validEntries.push([k, JSON.stringify(v)]);
    }
  }

  if (validEntries.length === 0) {
    return {
      ok: false,
      error: 'No Bunn Adventure save data found in this file.',
      restoredKeys: 0,
    };
  }

  // Validate main save payload if present
  const saveEntry = validEntries.find(([k]) => k === SAVE_KEY);
  if (saveEntry) {
    try {
      const saveParsed = JSON.parse(saveEntry[1]) as Partial<SaveData>;
      if (!saveParsed || typeof saveParsed !== 'object' || !Number.isFinite(saveParsed.px)) {
        return { ok: false, error: 'Saved game data inside backup is corrupted.', restoredKeys: 0 };
      }
    } catch {
      return { ok: false, error: 'Saved game data inside backup is corrupted.', restoredKeys: 0 };
    }
  }

  // Clear existing keys first so stale data doesn't linger, then restore
  for (const k of BACKUP_KEYS) {
    lsRemove(k);
    deleteState(k).catch(() => {});
  }

  for (const [k, v] of validEntries) {
    lsSet(k, v);
    try {
      saveState(k, JSON.parse(v)).catch(() => {});
    } catch {
      saveState(k, v).catch(() => {});
    }
  }

  return { ok: true, restoredKeys: validEntries.length };
}


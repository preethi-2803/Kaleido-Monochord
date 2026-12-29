/**
 * Persistent settings manager for Kaleido Monochord.
 * Stores audio, display, and gameplay preferences across browser sessions
 * using localStorage with safe fallback when storage is unavailable.
 */

import { DEFAULT_SYMMETRY_ORDER, SYMMETRY_ORDERS } from '../config.js';

export const SETTINGS_STORAGE_KEY = 'kaleido_monochord_settings_v1';

export const DEFAULT_SETTINGS = Object.freeze({
  // Audio
  muted: false,
  musicVolume: 0.38,
  sfxVolume: 0.72,
  // Display
  ambientLight: true,
  reducedMotion: false,
  // Gameplay
  symmetryOrder: DEFAULT_SYMMETRY_ORDER,
  showGuides: true,
  showRatioBadges: true,
  tideAssist: false,
});

function clamp01(value, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(1, Math.max(0, num));
}

function sanitizeSymmetry(value) {
  const num = Number(value);
  return SYMMETRY_ORDERS.includes(num) ? num : DEFAULT_SYMMETRY_ORDER;
}

export class SettingsManager {
  /**
   * @param {{ storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null }} [options]
   */
  constructor(options = {}) {
    this.storage = options.storage !== undefined
      ? options.storage
      : (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null);

    /** @type {typeof DEFAULT_SETTINGS & Record<string, any>} */
    this.values = { ...DEFAULT_SETTINGS };
    this.load();
  }

  /**
   * Load and sanitize saved preferences from storage.
   */
  load() {
    if (!this.storage) return this.values;
    try {
      const raw = this.storage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return this.values;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return this.values;

      if (typeof parsed.muted === 'boolean') this.values.muted = parsed.muted;
      if (parsed.musicVolume !== undefined) {
        this.values.musicVolume = clamp01(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume);
      }
      if (parsed.sfxVolume !== undefined) {
        this.values.sfxVolume = clamp01(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume);
      }
      if (typeof parsed.ambientLight === 'boolean') this.values.ambientLight = parsed.ambientLight;
      if (typeof parsed.reducedMotion === 'boolean') this.values.reducedMotion = parsed.reducedMotion;
      if (parsed.symmetryOrder !== undefined) {
        this.values.symmetryOrder = sanitizeSymmetry(parsed.symmetryOrder);
      }
      if (typeof parsed.showGuides === 'boolean') this.values.showGuides = parsed.showGuides;
      if (typeof parsed.showRatioBadges === 'boolean') this.values.showRatioBadges = parsed.showRatioBadges;
      if (typeof parsed.tideAssist === 'boolean') this.values.tideAssist = parsed.tideAssist;
    } catch {
      // Ignore corrupt or blocked storage cleanly
    }
    return this.values;
  }

  /**
   * Persist current preferences to storage.
   * @returns {boolean} True when persisted successfully
   */
  save() {
    if (!this.storage) return false;
    try {
      this.storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.values));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Read an immutable snapshot of all settings.
   */
  getAll() {
    return { ...this.values };
  }

  /**
   * Update a single preference safely and save immediately.
   * @param {keyof typeof DEFAULT_SETTINGS} key
   * @param {any} value
   */
  set(key, value) {
    switch (key) {
      case 'musicVolume':
        this.values.musicVolume = clamp01(value, DEFAULT_SETTINGS.musicVolume);
        break;
      case 'sfxVolume':
        this.values.sfxVolume = clamp01(value, DEFAULT_SETTINGS.sfxVolume);
        break;
      case 'symmetryOrder':
        this.values.symmetryOrder = sanitizeSymmetry(value);
        break;
      case 'muted':
      case 'ambientLight':
      case 'reducedMotion':
      case 'showGuides':
      case 'showRatioBadges':
      case 'tideAssist':
        this.values[key] = Boolean(value);
        break;
      default:
        return this.values;
    }
    this.save();
    return this.getAll();
  }

  /**
   * Restore all preferences to clean defaults and persist.
   */
  resetDefaults() {
    this.values = { ...DEFAULT_SETTINGS };
    this.save();
    return this.getAll();
  }
}

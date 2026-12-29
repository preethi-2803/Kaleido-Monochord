/* Auto-generated single-file classic script bundle for Kaleido Monochord.
 * Ensures full playability directly via file:// AND over HTTP/HTTPS with zero CORS errors.
 * Built from modular ES sources under js/.
 */
(function () {
  'use strict';

  const __factories = Object.create(null);
  const __cache = Object.create(null);

  function __define(id, factory) {
    __factories[id] = factory;
  }

  function __require(id) {
    if (__cache[id]) return __cache[id];
    const factory = __factories[id];
    if (!factory) {
      throw new Error('Bundle missing module: ' + id);
    }
    const mod = factory(__require);
    __cache[id] = mod;
    return mod;
  }

  __define('js/config.js', function (__require) {
/**
 * Centralized configuration for Kaleido Monochord.
 * Keeps theme colors, rose window geometry ratios, monochord string tuning,
 * movable shard defaults, and input bindings in one place.
 */
const APP_CONFIG = Object.freeze({
  title: 'Kaleido Monochord',
  version: '0.2.0',
  maxDpr: 2,
  fixedDeltaSeconds: 1 / 60,
  maxFrameDeltaSeconds: 0.05,
});

/**
 * Stained glass cathedral color palette.
 * Jewel tones inspired by Gothic rose windows paired with deep stone & lead came.
 */
const THEME = Object.freeze({
  obsidian: '#07080e',
  cathedralDark: '#0c0e17',
  stoneOuter: '#1b1d29',
  stoneMid: '#272a39',
  stoneHighlight: '#464a61',
  leadCame: '#090a10',
  leadSheen: '#232635',
  brass: '#e6c278',
  brassDark: '#8f6c2e',
  brassHairline: 'rgba(222, 187, 114, 0.30)',
  symmetryAxis: 'rgba(235, 206, 142, 0.14)',

  glass: Object.freeze({
    sapphire: Object.freeze({ core: '#6fa4ff', mid: '#2f5fd0', deep: '#132459' }),
    ruby: Object.freeze({ core: '#ff7d95', mid: '#c62f53', deep: '#4f0f24' }),
    amber: Object.freeze({ core: '#ffe08a', mid: '#d88c28', deep: '#5c3108' }),
    emerald: Object.freeze({ core: '#6ee7c8', mid: '#1f8e76', deep: '#0b3830' }),
    amethyst: Object.freeze({ core: '#c29bff', mid: '#7143c9', deep: '#2b1557' }),
    teal: Object.freeze({ core: '#6ce0f5', mid: '#1a88ab', deep: '#0b3145' }),
  }),

  petalOrder: Object.freeze([
    'sapphire',
    'ruby',
    'amber',
    'emerald',
    'amethyst',
    'teal',
  ]),
});

/**
 * Normalized radial ratios relative to the main rose window radius (R = 1.0).
 * Modifying these updates rendering, string span, and shard boundaries consistently.
 */
const ROSE_GEOMETRY = Object.freeze({
  petals: 12,
  outerBorderSegments: 24,
  paddingFactor: 0.425, // Fraction of min(viewportWidth, viewportHeight) used as outer radius
  outerStoneRatio: 1.06,
  outerRimRatio: 0.99,
  outerBorderOuterRatio: 0.95,
  outerBorderInnerRatio: 0.84,
  petalOuterRatio: 0.82,
  petalInnerRatio: 0.50,
  medallionRingRatio: 0.43,
  medallionRadiusRatio: 0.068,
  innerRosetteOuterRatio: 0.34,
  innerRosetteInnerRatio: 0.16,
  oculusOuterRatio: 0.145,
  oculusInnerRatio: 0.088,
  chordSpanRatio: 0.835, // Half-radius where monochord strings anchor to brass bridges
  shardBoundaryRatio: 0.80, // Max radial distance from center for movable shard centers
});

/**
 * Six basic horizontal monochord strings tuned to classic just-intonation ratios.
 * yRatio is normalized relative to the rose window radius (-1 top .. +1 bottom).
 */
const MONOCHORD_STRINGS = Object.freeze([
  Object.freeze({ id: 'str-1', key: '1', label: '2:1', ratio: 2.0, yRatio: -0.50, colorKey: 'teal', visualHz: 11.5 }),
  Object.freeze({ id: 'str-2', key: '2', label: '3:2', ratio: 1.5, yRatio: -0.30, colorKey: 'sapphire', visualHz: 9.8 }),
  Object.freeze({ id: 'str-3', key: '3', label: '4:3', ratio: 4 / 3, yRatio: -0.10, colorKey: 'amethyst', visualHz: 8.6 }),
  Object.freeze({ id: 'str-4', key: '4', label: '5:4', ratio: 1.25, yRatio: 0.10, colorKey: 'emerald', visualHz: 7.7 }),
  Object.freeze({ id: 'str-5', key: '5', label: '9:8', ratio: 9 / 8, yRatio: 0.30, colorKey: 'amber', visualHz: 6.8 }),
  Object.freeze({ id: 'str-6', key: '6', label: '1:1', ratio: 1.0, yRatio: 0.50, colorKey: 'ruby', visualHz: 6.0 }),
]);

/**
 * Available kaleidoscopic rotational symmetry orders for the shard reflections.
 */
const SYMMETRY_ORDERS = Object.freeze([4, 6, 8, 12]);
const DEFAULT_SYMMETRY_ORDER = 6;

/**
 * Initial movable symmetry shards positioned in clean geometric balance.
 * Coordinates (xRatio, yRatio) are normalized relative to rose window radius R.
 */
const INITIAL_SHARDS = Object.freeze([
  Object.freeze({ id: 'shard-1', name: 'Amber Prism', xRatio: 0.0, yRatio: -0.60, sizeRatio: 0.072, rotation: 0, colorKey: 'amber' }),
  Object.freeze({ id: 'shard-2', name: 'Sapphire Kite', xRatio: 0.34, yRatio: -0.20, sizeRatio: 0.062, rotation: Math.PI / 6, colorKey: 'sapphire' }),
  Object.freeze({ id: 'shard-3', name: 'Ruby Diamond', xRatio: -0.28, yRatio: 0.24, sizeRatio: 0.060, rotation: -Math.PI / 4, colorKey: 'ruby' }),
]);

/**
 * Keyboard movement, physics smoothing, and collision tuning constants.
 */
const INTERACTION_CONFIG = Object.freeze({
  // Smooth keyboard shard movement (acceleration, cap, exponential drag)
  shardAccel: 3.4, // Normalized radii / sec^2
  shardMaxSpeed: 0.92, // Normalized radii / sec
  shardDamping: 7.2, // Smooth deceleration factor when no key is pressed

  // Smooth mouse drag spring-follow (stiff enough to feel tight, soft enough to glide)
  shardDragStiffness: 24.0,
  shardDragMaxSpeed: 3.2,

  // Collision & visual feedback tuning
  shardCollisionRadiusScale: 0.78, // Multiplier on shard.sizeRatio for rim & string checks
  boundaryRestitution: 0.36, // Soft bounce factor against rose window rim
  stringCollisionCooldown: 0.14, // Seconds before same shard re-triggers same string
  stringBounceFactor: 0.18, // Subtle tactile impulse when gliding across a string
  trailMaxPoints: 12,
  trailMinSpeed: 0.04,
  rippleDuration: 0.55,
  feedbackHoldSeconds: 1.15,

  shardRotationWheelStep: Math.PI / 18, // 10 deg per mouse wheel notch
  stringHitThresholdRatio: 0.048, // Normalized hit distance for hovering/clicking a string
  stringMaxAmplitudeRatio: 0.062, // Peak visual wave displacement relative to R
  stringDamping: 2.05, // Exponential decay factor for fundamental mode
  stringHarmonicCount: 4, // Fundamental + 3 overtones for realistic motion
  stringOvertoneDampingStep: 0.85, // Higher harmonics decay faster per mode
  bridgeAttachThresholdRatio: 0.056, // Vertical proximity for shard to act as string bridge
  bridgeReleaseThresholdRatio: 0.095, // Vertical hysteresis distance to release bridge cleanly
  bridgeMinDivision: 0.14, // Prevent degenerate tiny segment lengths
  bridgeMaxDivision: 0.86,
  ratioSnapTolerance: 0.018, // Normalized tolerance for exact harmonic ratio detection
});

/**
 * Canonical harmonic monochord division points (p = left length / total length).
 * Segment ratio is left:right; intervalName refers to the larger segment vs. open string.
 */
const HARMONIC_DIVISIONS = Object.freeze([
  Object.freeze({ p: 1 / 2, segRatio: '1:1', interval: 'Octave', pitchRatio: '2:1' }),
  Object.freeze({ p: 2 / 3, segRatio: '2:1', interval: 'Fifth', pitchRatio: '3:2' }),
  Object.freeze({ p: 1 / 3, segRatio: '1:2', interval: 'Fifth', pitchRatio: '3:2' }),
  Object.freeze({ p: 3 / 4, segRatio: '3:1', interval: 'Fourth', pitchRatio: '4:3' }),
  Object.freeze({ p: 1 / 4, segRatio: '1:3', interval: 'Fourth', pitchRatio: '4:3' }),
  Object.freeze({ p: 3 / 5, segRatio: '3:2', interval: 'Major 6th', pitchRatio: '5:3' }),
  Object.freeze({ p: 2 / 5, segRatio: '2:3', interval: 'Major 6th', pitchRatio: '5:3' }),
  Object.freeze({ p: 4 / 5, segRatio: '4:1', interval: 'Major 3rd', pitchRatio: '5:4' }),
  Object.freeze({ p: 1 / 5, segRatio: '1:4', interval: 'Major 3rd', pitchRatio: '5:4' }),
  Object.freeze({ p: 5 / 6, segRatio: '5:1', interval: 'Minor 3rd', pitchRatio: '6:5' }),
  Object.freeze({ p: 1 / 6, segRatio: '1:5', interval: 'Minor 3rd', pitchRatio: '6:5' }),
]);

/**
 * Reversing ebb and flood tide current parameters.
 * Positive flow = Flood (→ right), Negative flow = Ebb (← left).
 */
const TIDE_CONFIG = Object.freeze({
  periodSeconds: 18.0, // Full Flood -> Slack -> Ebb -> Slack cycle
  slackThreshold: 0.10, // |strength| below this reads as calm slack water
  maxShardAccel: 0.42, // Open-glass current acceleration (R / s^2)
  bridgeGripFactor: 0.04, // Seated bridge pin resists drift so ratio locks stay stable
  dragBiasFactor: 0.08, // Subtle current feel while dragging with the mouse
  stringExciteThreshold: 0.18, // Current strength at which strings begin to hum gently
  stringSympathyRate: 0.022, // Gentle amplitude excitation rate per second at peak tide
  stringSkewAmount: 0.24, // Directional wave lean toward current direction
  particleCount: 28, // Drifting current ribbon streaks inside the rose glass
  particleBaseSpeed: 0.26, // Visual ribbon drift speed (R / s) at peak tide
});

/**
 * Adjustable symmetry axis & shard alignment tuning constants.
 */
const AXIS_CONFIG = Object.freeze({
  keyboardRotateSpeed: 1.45, // Radians / sec when holding Z/X or [/]
  rotateDamping: 8.5, // Smooth angular stop when key released
  wheelRotateStep: Math.PI / 36, // 5 deg per Shift+Wheel notch
  alignToleranceDeg: 4.5, // ±4.5° counts as aligned with target rose symmetry
  shardValidDistanceRatio: 0.068, // Max perpendicular distance (in R) to count as valid on-axis
  handleHitRadiusRatio: 0.085, // Grab radius for the outer-rim axis rotation knob
});

/**
 * Default shortcut bindings mapped to descriptive actions.
 */
const KEY_BINDINGS = Object.freeze({
  toggleInfo: Object.freeze(['KeyH', 'KeyI']),
  toggleLight: Object.freeze(['KeyL']),
  toggleMute: Object.freeze(['KeyV']),
  flipTide: Object.freeze(['KeyT']),
  cycleSymmetry: Object.freeze(['KeyM']),
  cycleShardNext: Object.freeze(['KeyE', 'Tab']),
  cycleShardPrev: Object.freeze(['KeyQ']),
  pluckActive: Object.freeze(['Space']),
  togglePause: Object.freeze(['KeyP', 'Escape']),
  toggleLevels: Object.freeze(['KeyG']),
  nextPuzzle: Object.freeze(['Enter']),
  resetView: Object.freeze(['KeyR']),
  pluck1: Object.freeze(['Digit1']),
  pluck2: Object.freeze(['Digit2']),
  pluck3: Object.freeze(['Digit3']),
  pluck4: Object.freeze(['Digit4']),
  pluck5: Object.freeze(['Digit5']),
  pluck6: Object.freeze(['Digit6']),
});


  return { APP_CONFIG, THEME, ROSE_GEOMETRY, MONOCHORD_STRINGS, SYMMETRY_ORDERS, DEFAULT_SYMMETRY_ORDER, INITIAL_SHARDS, INTERACTION_CONFIG, HARMONIC_DIVISIONS, TIDE_CONFIG, AXIS_CONFIG, KEY_BINDINGS };
  });

  __define('js/assets/assets.js', function (__require) {
/**
 * Assets module scaffold.
 * Responsible for loading external assets (images, audio, fonts) when added,
 * and generating lightweight procedural textures cached on offscreen canvases.
 */
const { THEME } = __require('js/config.js');
/**
 * @typedef {Object} AssetManifest
 * @property {Array<{id: string, src: string}>} images
 * @property {Array<{id: string, src: string}>} audio
 */

/** @type {AssetManifest} */
const DEFAULT_MANIFEST = Object.freeze({
  images: [],
  audio: [],
});

/**
 * Deterministic pseudo-random generator for reproducible procedural textures.
 * @param {number} seed
 * @returns {() => number}
 */
function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}
class AssetManager {
  constructor() {
    /** @type {Map<string, HTMLCanvasElement | HTMLImageElement>} */
    this.textures = new Map();
    /** @type {Map<string, AudioBuffer | HTMLAudioElement>} */
    this.audio = new Map();
    /** @type {boolean} */
    this.ready = false;
  }

  /**
   * Initialize procedural assets and load any entries declared in the manifest.
   * @param {AssetManifest} [manifest]
   * @returns {Promise<void>}
   */
  async load(manifest = DEFAULT_MANIFEST) {
    this.generateGlassTexture();
    this.generateStoneTexture();

    const imageTasks = manifest.images.map((entry) => this.loadImage(entry.id, entry.src));
    await Promise.all(imageTasks);

    this.ready = true;
  }

  /**
   * Pre-generate a rich cathedral glass texture (mottled tint blobs, antique
   * hand-blown striations, tiny trapped air bubbles, and mineral seed specks).
   * Lightweight (128x128) and reusable via CanvasPattern.
   */
  generateGlassTexture() {
    if (typeof document === 'undefined') return;
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createSeededRng(4207);
    ctx.clearRect(0, 0, size, size);

    // 1. Soft mottled glass tint blobs
    for (let i = 0; i < 68; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const radius = 8 + rng() * 22;
      const isLight = rng() > 0.44;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, isLight ? 'rgba(255, 250, 232, 0.09)' : 'rgba(6, 8, 16, 0.11)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Delicate antique slumped-glass striations / flow ribbons
    ctx.lineCap = 'round';
    for (let i = 0; i < 18; i += 1) {
      const y0 = rng() * size;
      const amp = 4 + rng() * 9;
      const isHighlight = rng() > 0.42;
      ctx.strokeStyle = isHighlight
        ? `rgba(255, 248, 224, ${(0.03 + rng() * 0.04).toFixed(3)})`
        : `rgba(8, 12, 24, ${(0.035 + rng() * 0.045).toFixed(3)})`;
      ctx.lineWidth = 0.8 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(size * 0.5, y0 + (rng() > 0.5 ? amp : -amp), size, y0 + (rng() - 0.5) * amp);
      ctx.stroke();
    }

    // 3. Tiny trapped cathedral-glass air bubbles
    for (let i = 0; i < 24; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 0.9 + rng() * 1.9;
      ctx.strokeStyle = `rgba(255, 252, 238, ${(0.05 + rng() * 0.06).toFixed(3)})`;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Fine mineral seed specks
    for (let i = 0; i < 110; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const alpha = 0.02 + rng() * 0.055;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, y, 1.2, 1.2);
    }

    this.textures.set('glassGrain', canvas);
  }

  /**
   * Pre-generate a subtle carved dark stone speckle & chisel texture for the cathedral wall.
   */
  generateStoneTexture() {
    if (typeof document === 'undefined') return;
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createSeededRng(9187);
    ctx.fillStyle = THEME.cathedralDark;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 340; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 0.6 + rng() * 1.5;
      const alpha = 0.02 + rng() * 0.045;
      ctx.fillStyle = rng() > 0.48
        ? `rgba(186, 192, 218, ${alpha.toFixed(3)})`
        : `rgba(0, 0, 0, ${(alpha * 1.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle limestone chisel grain strokes
    for (let i = 0; i < 16; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 10 + rng() * 20;
      ctx.strokeStyle = 'rgba(215, 210, 195, 0.024)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (rng() - 0.5) * 3);
      ctx.stroke();
    }

    this.textures.set('stoneGrain', canvas);
  }

  /**
   * Future-ready image loader hook.
   * @param {string} id
   * @param {string} src
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(id, src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.textures.set(id, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image asset "${id}" from ${src}`));
      img.src = src;
    });
  }

  /**
   * Retrieve a cached texture or canvas pattern source by id.
   * @param {string} id
   * @returns {HTMLCanvasElement | HTMLImageElement | null}
   */
  getTexture(id) {
    return this.textures.get(id) ?? null;
  }

  /**
   * Release cached asset references.
   */
  destroy() {
    this.textures.clear();
    this.audio.clear();
    this.ready = false;
  }
}


  return { DEFAULT_MANIFEST, AssetManager };
  });

  __define('js/audio/audio.js', function (__require) {
/**
 * Procedural Web Audio engine for Kaleido Monochord.
 * Synthesizes ambient stained-glass cathedral background music, just-intonation
 * monochord string plucks (scaling by exact Pythagorean division length),
 * crystalline shard movement effects, and win / lose / UI feedback cues.
 *
 * Zero external audio assets required; degrades safely when Web Audio is unavailable.
 */

const AUDIO_STORAGE_KEY = 'kaleido_monochord_audio_v1';
const BASE_FUNDAMENTAL_HZ = 196.0; // Warm G3 cathedral root

function clamp01(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(1, Math.max(0, num));
}
class AudioManager {
  /**
   * @param {{
   *   AudioContextClass?: typeof AudioContext | null,
   *   storage?: Pick<Storage, 'getItem' | 'setItem'> | null,
   * }} [options]
   */
  constructor(options = {}) {
    this.AudioContextClass = options.AudioContextClass !== undefined
      ? options.AudioContextClass
      : (typeof globalThis.AudioContext !== 'undefined'
        ? globalThis.AudioContext
        : (typeof globalThis.webkitAudioContext !== 'undefined'
          ? globalThis.webkitAudioContext
          : null));

    this.storage = options.storage !== undefined
      ? options.storage
      : (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null);

    /** @type {AudioContext | null} */
    this.ctx = null;
    /** @type {GainNode | null} */
    this.masterGain = null;
    /** @type {GainNode | null} */
    this.musicGain = null;
    /** @type {GainNode | null} */
    this.sfxGain = null;

    this.unlocked = false;
    this.muted = false;
    this.musicVolume = 0.38;
    this.sfxVolume = 0.72;
    this.ducked = false;
    this.musicPlaying = false;
    /** @type {Array<{ osc: OscillatorNode, gain: GainNode }>} */
    this.padVoices = [];
    /** @type {ReturnType<typeof setInterval> | null} */
    this.chimeTimer = null;
    this.lastSlideSoundMs = 0;

    this.loadSettings();
  }

  /**
   * Load persisted mute and volume settings safely.
   */
  loadSettings() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (Number.isFinite(parsed.musicVolume)) this.musicVolume = clamp01(parsed.musicVolume);
      if (Number.isFinite(parsed.sfxVolume)) this.sfxVolume = clamp01(parsed.sfxVolume);
    } catch {
      // Ignore storage access errors
    }
  }

  /**
   * Persist current mute and volume settings safely.
   */
  saveSettings() {
    if (!this.storage) return;
    try {
      this.storage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({
          muted: this.muted,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Unlock and initialize the AudioContext on first user gesture.
   * @returns {boolean} True if audio engine is active and ready
   */
  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume?.().catch(() => {});
      }
      if (!this.musicPlaying) this.startAmbientMusic();
      return true;
    }

    if (!this.AudioContextClass) return false;

    try {
      this.ctx = new this.AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyGainLevels();
      this.unlocked = true;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume?.().catch(() => {});
      }
      this.startAmbientMusic();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Smoothly sync master, music, and SFX gain buses.
   */
  applyGainLevels() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const duckFactor = this.ducked ? 0.42 : 1.0;

    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * duckFactor, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyGainLevels();
    this.saveSettings();
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setMusicVolume(volume) {
    this.musicVolume = clamp01(volume);
    this.applyGainLevels();
    this.saveSettings();
    return this.musicVolume;
  }

  setSfxVolume(volume) {
    this.sfxVolume = clamp01(volume);
    this.applyGainLevels();
    this.saveSettings();
    return this.sfxVolume;
  }

  /**
   * Gently lower ambient music during pause / modal screens.
   * @param {boolean} ducked
   */
  setDucked(ducked) {
    this.ducked = Boolean(ducked);
    this.applyGainLevels();
  }

  /**
   * Return human-readable audio state for UI diagnostics.
   */
  getStatus() {
    if (!this.AudioContextClass) return 'Unavailable';
    if (this.muted) return 'Muted';
    if (!this.unlocked) return 'Tap to enable';
    return this.musicPlaying ? 'Playing' : 'Ready';
  }

  /**
   * Start the serene stained-glass cathedral pad & sparse harmonic bell chimes.
   */
  startAmbientMusic() {
    if (!this.ctx || !this.musicGain || this.musicPlaying) return;
    this.musicPlaying = true;

    const now = this.ctx.currentTime;
    // Warm suspended Lydian chord: G2, D3, B3, A4, F#4
    const padFreqs = [98.0, 146.83, 246.94, 369.99, 440.0];

    for (let i = 0; i < padFreqs.length; i += 1) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(padFreqs[i], now);
      // Gentle crystalline detune shimmer
      if (osc.detune) osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 3.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520 + i * 95, now);

      const level = i < 2 ? 0.14 : 0.055;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 1.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);

      this.padVoices.push({ osc, gain });
    }

    // Sparse luminous glass chimes every 4.2s
    const chimeScale = [392.0, 440.0, 493.88, 587.33, 659.25, 739.99];
    let step = 0;
    this.chimeTimer = setInterval(() => {
      if (!this.ctx || !this.musicGain || this.muted || this.ducked) return;
      const freq = chimeScale[step % chimeScale.length];
      step = (step + 2) % chimeScale.length;
      this.playTone({
        freq,
        type: 'sine',
        gainPeak: 0.055,
        attack: 0.04,
        decay: 2.8,
        bus: this.musicGain,
      });
    }, 4200);
  }

  /**
   * Stop and disconnect ambient music voices cleanly.
   */
  stopAmbientMusic() {
    this.musicPlaying = false;
    if (this.chimeTimer !== null) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    const now = this.ctx?.currentTime ?? 0;
    for (const voice of this.padVoices) {
      try {
        voice.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        voice.osc.stop(now + 0.25);
        voice.osc.disconnect();
      } catch {
        // Ignore already-stopped oscillators
      }
    }
    this.padVoices.length = 0;
  }

  /**
   * Reusable low-allocation tone synthesizer helper.
   * @param {{
   *   freq: number,
   *   freqEnd?: number,
   *   type?: OscillatorType,
   *   gainPeak: number,
   *   attack?: number,
   *   decay: number,
   *   delay?: number,
   *   bus?: GainNode | null,
   * }} opts
   */
  playTone(opts) {
    if (!this.ctx || this.muted) return;
    const bus = opts.bus ?? this.sfxGain;
    if (!bus) return;

    const now = this.ctx.currentTime + (opts.delay ?? 0);
    const attack = opts.attack ?? 0.008;
    const decay = Math.max(0.04, opts.decay);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(40, opts.freq), now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + decay);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + attack + decay + 0.04);
  }

  /**
   * Compute exact Pythagorean pitch frequency for a monochord string & optional division.
   * @param {number} stringRatio
   * @param {number | null} [divisionPoint]
   * @param {'whole' | 'left' | 'right'} [segment]
   * @returns {number}
   */
  computeStringFrequency(stringRatio, divisionPoint = null, segment = 'whole') {
    const openHz = BASE_FUNDAMENTAL_HZ * Math.max(0.5, stringRatio);
    if (divisionPoint === null || segment === 'whole') return openHz;
    const lenRatio = segment === 'left'
      ? Math.max(0.14, Math.min(0.86, divisionPoint))
      : Math.max(0.14, Math.min(0.86, 1 - divisionPoint));
    return openHz / lenRatio;
  }

  /**
   * Play a realistic plucked monochord string vibration (fundamental + 2nd overtone).
   * @param {number} stringRatio
   * @param {number | null} [divisionPoint]
   * @param {number} [strength]
   * @param {'whole' | 'left' | 'right'} [segment]
   */
  playStringPluck(stringRatio, divisionPoint = null, strength = 0.85, segment = 'whole') {
    const freq = this.computeStringFrequency(stringRatio, divisionPoint, segment);
    const amp = Math.min(1, Math.max(0.15, strength));

    // Warm plucked fundamental
    this.playTone({
      freq,
      type: 'triangle',
      gainPeak: 0.20 * amp,
      attack: 0.006,
      decay: 1.45,
    });
    // Shimmering glass 2nd harmonic overtone
    this.playTone({
      freq: freq * 2,
      type: 'sine',
      gainPeak: 0.085 * amp,
      attack: 0.004,
      decay: 0.82,
    });
  }

  playShardGrab() {
    this.playTone({ freq: 523.25, freqEnd: 659.25, type: 'sine', gainPeak: 0.09, decay: 0.14 });
  }

  playShardDrop() {
    this.playTone({ freq: 440, freqEnd: 329.63, type: 'sine', gainPeak: 0.08, decay: 0.16 });
  }

  /**
   * Rate-limited subtle crystalline hush while sliding shards smoothly.
   * @param {number} speedRatio (0..1)
   */
  playShardSlide(speedRatio) {
    if (speedRatio < 0.28) return;
    const nowMs = Date.now();
    if (nowMs - this.lastSlideSoundMs < 130) return;
    this.lastSlideSoundMs = nowMs;

    this.playTone({
      freq: 587.33 + speedRatio * 240,
      type: 'sine',
      gainPeak: 0.025 + speedRatio * 0.025,
      attack: 0.015,
      decay: 0.12,
    });
  }

  playRatioLock(isPerfect = false) {
    this.playTone({ freq: 587.33, type: 'sine', gainPeak: 0.16, decay: 0.75 });
    this.playTone({ freq: 880.0, type: 'sine', gainPeak: 0.13, decay: 0.95, delay: 0.07 });
    if (isPerfect) {
      this.playTone({ freq: 1174.66, type: 'sine', gainPeak: 0.12, decay: 1.25, delay: 0.14 });
    }
  }

  playAxisAlign() {
    this.playTone({ freq: 392.0, type: 'triangle', gainPeak: 0.15, decay: 0.75 });
    this.playTone({ freq: 783.99, type: 'sine', gainPeak: 0.12, decay: 1.1, delay: 0.06 });
  }

  playRimBump(strength = 0.5) {
    const s = Math.min(1, Math.max(0.2, strength));
    this.playTone({ freq: 165, freqEnd: 92, type: 'sine', gainPeak: 0.12 * s, decay: 0.18 });
  }

  playHazardHit() {
    this.playTone({ freq: 311.13, freqEnd: 155.56, type: 'sawtooth', gainPeak: 0.10, decay: 0.28 });
    this.playTone({ freq: 466.16, freqEnd: 220.0, type: 'triangle', gainPeak: 0.09, decay: 0.34, delay: 0.03 });
  }

  /**
   * Gentle rising (Flood) or falling (Ebb) tide shimmer.
   * @param {'flood' | 'ebb' | 'slack'} state
   */
  playTideFlip(state) {
    if (state === 'flood') {
      this.playTone({ freq: 246.94, freqEnd: 392.0, type: 'sine', gainPeak: 0.08, attack: 0.04, decay: 0.45 });
    } else if (state === 'ebb') {
      this.playTone({ freq: 392.0, freqEnd: 220.0, type: 'sine', gainPeak: 0.08, attack: 0.04, decay: 0.45 });
    }
  }

  playButtonClick() {
    this.playTone({ freq: 698.46, type: 'sine', gainPeak: 0.055, attack: 0.004, decay: 0.07 });
  }

  playVictory(isGrand = false) {
    const notes = isGrand
      ? [392.0, 493.88, 587.33, 783.99, 987.77]
      : [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'sine',
        gainPeak: 0.15,
        attack: 0.012,
        decay: idx === notes.length - 1 ? 1.8 : 0.9,
        delay: idx * 0.095,
      });
    });
  }

  playFailure() {
    const notes = [329.63, 293.66, 246.94, 196.0];
    notes.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'triangle',
        gainPeak: 0.11,
        attack: 0.015,
        decay: idx === notes.length - 1 ? 1.2 : 0.45,
        delay: idx * 0.12,
      });
    });
  }

  destroy() {
    this.stopAmbientMusic();
    if (this.ctx) {
      this.ctx.close?.().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.unlocked = false;
  }
}


  return { AudioManager };
  });

  __define('js/physics/physics.js', function (__require) {
/**
 * Physics, realistic multi-harmonic monochord string simulation, division-point
 * ratio detection, smooth shard movement, and collision detection.
 */
const { APP_CONFIG, AXIS_CONFIG, DEFAULT_SYMMETRY_ORDER, HARMONIC_DIVISIONS, INITIAL_SHARDS, INTERACTION_CONFIG, MONOCHORD_STRINGS, ROSE_GEOMETRY, SYMMETRY_ORDERS, TIDE_CONFIG } = __require('js/config.js');
const TWO_PI = Math.PI * 2;

/**
 * @typedef {Object} RoseBounds
 * @property {number} width
 * @property {number} height
 * @property {number} centerX
 * @property {number} centerY
 * @property {number} radius
 */

/**
 * @typedef {Object} PolarCoord
 * @property {number} radiusNormalized
 * @property {number} angleRadians
 * @property {number} angleDegrees
 */

/**
 * @typedef {Object} HarmonicMode
 * @property {number} mode         1 = fundamental, 2 = 2nd harmonic, ...
 * @property {number} amplitude    Current displacement amplitude (normalized to R)
 * @property {number} phase        Phase in radians
 */

/**
 * @typedef {Object} StringSegmentState
 * @property {HarmonicMode[]} modes
 * @property {number} peakEnvelope Positive/negative ghost envelope amplitude
 * @property {number} glow         Segment luminance glow (0..1)
 */

/**
 * @typedef {Object} RatioMatch
 * @property {boolean} isExact
 * @property {string} segRatio     e.g. "2:1" or "42:58"
 * @property {string} interval     e.g. "Fifth" or "Custom"
 * @property {string} pitchRatio   e.g. "3:2" or "1.72:1"
 * @property {number} targetP      Exact mathematical p when matched, else raw p
 * @property {number} exactness    0..1 proximity score (1 = exact mathematical lock)
 * @property {number} error        Signed offset (p - targetP)
 * @property {number} centsOffset  Pitch deviation in cents from matched ratio
 */

/**
 * @typedef {Object} MonochordStringState
 * @property {string} id
 * @property {string} key
 * @property {string} label
 * @property {number} ratio
 * @property {number} yRatio
 * @property {string} colorKey
 * @property {number} visualHz
 * @property {number} amplitude       Overall max displacement (kept synced for consumers/HUD)
 * @property {number} phase           Fundamental phase
 * @property {number} glow            Overall glow (0..1)
 * @property {number} pluckPointX     Normalized horizontal position (-1..1)
 * @property {boolean} hovered
 * @property {number} dragOffsetY
 * @property {number} dragPosT        Normalized 0..1 position where string is pulled
 * @property {number} pluckCount
 * @property {string | null} dividerShardId  ID of shard currently acting as movable bridge
 * @property {number | null} divisionPoint   Normalized bridge fraction p in (0..1), or null if undivided
 * @property {RatioMatch | null} detectedRatio
 * @property {string | null} lastLockedSegRatio
 * @property {number} ratioLockFlash  Brief gilded lock pulse (0..1)
 * @property {StringSegmentState} wholeSegment
 * @property {StringSegmentState} leftSegment
 * @property {StringSegmentState} rightSegment
 */

/**
 * @typedef {Object} TrailPoint
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} age
 */

/**
 * @typedef {Object} SymmetryShardState
 * @property {string} id
 * @property {string} name
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} prevXRatio
 * @property {number} prevYRatio
 * @property {number} vx
 * @property {number} vy
 * @property {number} speed
 * @property {number} targetXRatio
 * @property {number} targetYRatio
 * @property {number} sizeRatio
 * @property {number} rotation
 * @property {string} colorKey
 * @property {boolean} hovered
 * @property {boolean} dragging
 * @property {boolean} isMoving
 * @property {boolean} touchingBoundary
 * @property {string | null} dividingStringId
 * @property {number} hitFlash
 * @property {number} boundaryFlash
 * @property {TrailPoint[]} trail
 * @property {Record<string, number>} stringCooldowns
 */

/**
 * @typedef {Object} CollisionRipple
 * @property {'string' | 'boundary' | 'ratio'} kind
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} angleRadians
 * @property {string} colorKey
 * @property {number} age
 * @property {number} duration
 * @property {number} strength
 * @property {boolean} mirrored
 */

/**
 * @typedef {Object} CollisionEvent
 * @property {'string' | 'boundary' | 'ratio'} kind
 * @property {string} shardId
 * @property {string} shardName
 * @property {string} [stringId]
 * @property {string} [stringLabel]
 * @property {string} [ratioLabel]
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} impactSpeed
 * @property {number} time
 */

/**
 * Create a clean multi-harmonic standing wave segment container.
 * @returns {StringSegmentState}
 */
function createSegmentState() {
  const modes = [];
  for (let n = 1; n <= INTERACTION_CONFIG.stringHarmonicCount; n += 1) {
    modes.push({ mode: n, amplitude: 0, phase: 0 });
  }
  return {
    modes,
    peakEnvelope: 0,
    glow: 0,
  };
}

/**
 * Reset a wave segment smoothly to rest.
 * @param {StringSegmentState} seg
 */
function resetSegment(seg) {
  for (const m of seg.modes) {
    m.amplitude = 0;
    m.phase = 0;
  }
  seg.peakEnvelope = 0;
  seg.glow = 0;
}

/**
 * Excite a wave segment using a realistic plucked-string Fourier harmonic series:
 * amplitude_n ∝ sin(n * π * pluckT) / n².
 * Plucking near the center produces a pure round fundamental; plucking near the
 * bridge excites shimmering upper harmonics.
 * @param {StringSegmentState} seg
 * @param {number} strength   (0.15..1.2)
 * @param {number} pluckT     Normalized pluck location inside segment (0..1)
 * @param {number} maxAmp     Base maximum amplitude (normalized to R)
 */
function exciteSegment(seg, strength, pluckT, maxAmp) {
  const clampedT = clamp(pluckT, 0.08, 0.92);
  const clampedStrength = clamp(strength, 0.12, 1.2);
  let totalPeak = 0;

  for (const m of seg.modes) {
    // Classic triangular plucked-string Fourier weighting
    const coupling = Math.abs(Math.sin(m.mode * Math.PI * clampedT));
    const amp = (maxAmp * clampedStrength * coupling) / (m.mode * m.mode);
    m.amplitude = Math.max(m.amplitude * 0.35, amp);
    m.phase = Math.PI * 0.5; // Release from peak displacement
    totalPeak += m.amplitude;
  }

  seg.peakEnvelope = Math.max(seg.peakEnvelope, clamp(totalPeak, 0, maxAmp * 1.25));
  seg.glow = Math.max(seg.glow, clamp(clampedStrength, 0.25, 1.0));
}

/**
 * Advance all harmonic modes in a segment according to its effective length ratio.
 * Shorter segments vibrate faster (Pythagorean law: f ∝ 1 / lengthRatio).
 * Higher overtones damp faster than the fundamental mode.
 * @param {StringSegmentState} seg
 * @param {number} baseVisualHz
 * @param {number} lengthRatio   Fraction of open string length (0.14..1.0)
 * @param {number} dt
 * @returns {number} Current summed peak amplitude
 */
function stepSegment(seg, baseVisualHz, lengthRatio, dt) {
  const safeLen = clamp(lengthRatio, 0.14, 1.0);
  // Subtle visual frequency compression for very short segments so motion stays crisp & readable
  const freqScale = Math.pow(1 / safeLen, 0.72);
  let sumAmp = 0;

  for (const m of seg.modes) {
    if (m.amplitude > 0.00018) {
      const modeHz = baseVisualHz * freqScale * m.mode;
      const modeDamping =
        INTERACTION_CONFIG.stringDamping +
        (m.mode - 1) * INTERACTION_CONFIG.stringOvertoneDampingStep;
      m.phase += modeHz * TWO_PI * dt;
      m.amplitude *= Math.exp(-modeDamping * dt);
      sumAmp += m.amplitude;
    } else {
      m.amplitude = 0;
      m.phase = 0;
    }
  }

  if (seg.peakEnvelope > 0.0002) {
    seg.peakEnvelope *= Math.exp(-INTERACTION_CONFIG.stringDamping * 0.92 * dt);
  } else {
    seg.peakEnvelope = 0;
  }

  if (seg.glow > 0.002) {
    seg.glow *= Math.exp(-3.1 * dt);
  } else {
    seg.glow = 0;
  }

  return sumAmp;
}

/**
 * Evaluate exact physical multi-harmonic standing wave displacement along a segment.
 * Always equals exactly 0 at fixed endpoints (u = 0 and u = 1).
 * Optional `tideSkew` (-1..1) leans the wave profile subtly downstream with the current.
 * @param {StringSegmentState} seg
 * @param {number} u           Normalized position along the segment (0..1)
 * @param {number} [tideSkew]  Normalized current lean (-1 ebb .. +1 flood)
 * @returns {number} Normalized displacement (relative to R)
 */
function sampleSegmentDisplacement(seg, u, tideSkew = 0) {
  if (u <= 0 || u >= 1) return 0;

  // Smooth endpoint-preserving coordinate warp so fixed bridges remain strictly pinned
  const warp = clamp(tideSkew, -1, 1) * TIDE_CONFIG.stringSkewAmount;
  const uWarped = clamp(u - warp * Math.sin(Math.PI * u) * 0.45, 0, 1);

  let y = 0;
  for (const m of seg.modes) {
    if (m.amplitude <= 0.00018) continue;
    y += m.amplitude * Math.sin(m.mode * Math.PI * uWarped) * Math.sin(m.phase);
  }
  return y;
}

/**
 * Detect whether a string division point p in (0..1) matches an exact harmonic ratio.
 * Returns exact interval metadata when within tolerance, or live ratio readout otherwise.
 * @param {number} p
 * @param {number} [tolerance]
 * @returns {RatioMatch}
 */
function detectHarmonicRatio(p, tolerance = INTERACTION_CONFIG.ratioSnapTolerance) {
  const safeP = clamp(p, 0.01, 0.99);
  let best = HARMONIC_DIVISIONS[0];
  let bestError = safeP - best.p;
  let bestAbs = Math.abs(bestError);

  for (let i = 1; i < HARMONIC_DIVISIONS.length; i += 1) {
    const candidate = HARMONIC_DIVISIONS[i];
    const err = safeP - candidate.p;
    const absErr = Math.abs(err);
    if (absErr < bestAbs) {
      best = candidate;
      bestError = err;
      bestAbs = absErr;
    }
  }

  // Compute musical cents deviation relative to the larger segment ratio
  const largerActual = Math.max(safeP, 1 - safeP);
  const largerTarget = Math.max(best.p, 1 - best.p);
  const centsOffset = 1200 * Math.log2(largerTarget / largerActual);

  if (bestAbs <= tolerance) {
    const exactness = clamp(1 - bestAbs / tolerance, 0, 1);
    return {
      isExact: true,
      segRatio: best.segRatio,
      interval: best.interval,
      pitchRatio: best.pitchRatio,
      targetP: best.p,
      exactness,
      error: bestError,
      centsOffset,
    };
  }

  const leftPct = Math.round(safeP * 100);
  const rightPct = 100 - leftPct;
  const pitchFactor = 1 / largerActual;

  return {
    isExact: false,
    segRatio: `${leftPct}:${rightPct}`,
    interval: 'Custom',
    pitchRatio: `${pitchFactor.toFixed(2)}:1`,
    targetP: safeP,
    exactness: 0,
    error: 0,
    centsOffset: 0,
  };
}

/**
 * Convert Cartesian viewport coordinates to polar coordinates relative to the rose center.
 * @param {number} x
 * @param {number} y
 * @param {RoseBounds} bounds
 * @returns {PolarCoord}
 */
function cartesianToPolar(x, y, bounds) {
  const dx = x - bounds.centerX;
  const dy = y - bounds.centerY;
  const radius = bounds.radius > 0 ? Math.hypot(dx, dy) / bounds.radius : 0;
  const angleRadians = Math.atan2(dy, dx);
  const angleDegrees = ((angleRadians * 180) / Math.PI + 360) % 360;

  return { radiusNormalized: radius, angleRadians, angleDegrees };
}

/**
 * Convert normalized polar coordinates back to Cartesian canvas coordinates.
 * @param {number} radiusNormalized
 * @param {number} angleRadians
 * @param {RoseBounds} bounds
 * @returns {{x: number, y: number}}
 */
function polarToCartesian(radiusNormalized, angleRadians, bounds) {
  const r = radiusNormalized * bounds.radius;
  return {
    x: bounds.centerX + Math.cos(angleRadians) * r,
    y: bounds.centerY + Math.sin(angleRadians) * r,
  };
}

/**
 * Convert canvas pixel coordinates to normalized rose-window Cartesian coordinates (1 = R).
 * @param {number} x
 * @param {number} y
 * @param {RoseBounds} bounds
 * @returns {{xRatio: number, yRatio: number}}
 */
function canvasToNormalized(x, y, bounds) {
  if (bounds.radius <= 0) return { xRatio: 0, yRatio: 0 };
  return {
    xRatio: (x - bounds.centerX) / bounds.radius,
    yRatio: (y - bounds.centerY) / bounds.radius,
  };
}

/**
 * Convert normalized rose-window coordinates to canvas pixel coordinates.
 * @param {number} xRatio
 * @param {number} yRatio
 * @param {RoseBounds} bounds
 * @returns {{x: number, y: number}}
 */
function normalizedToCanvas(xRatio, yRatio, bounds) {
  return {
    x: bounds.centerX + xRatio * bounds.radius,
    y: bounds.centerY + yRatio * bounds.radius,
  };
}

/**
 * Compute horizontal chord endpoints inside the rose window aperture for a given yRatio.
 * @param {number} yRatio
 * @returns {{xHalfRatio: number}}
 */
function getChordHalfSpan(yRatio) {
  const span = ROSE_GEOMETRY.chordSpanRatio;
  const inside = Math.max(0, span * span - yRatio * yRatio);
  return { xHalfRatio: Math.sqrt(inside) };
}

/**
 * Compute rotated mirror transforms for a shard/point under N-fold rotational symmetry.
 * @param {{ xRatio: number, yRatio: number, rotation?: number }} point
 * @param {number} symmetryOrder
 * @returns {Array<{xRatio: number, yRatio: number, rotation: number, isPrimary: boolean, index: number}>}
 */
function getShardSymmetryCopies(point, symmetryOrder) {
  const count = Math.max(1, Math.round(symmetryOrder));
  const step = TWO_PI / count;
  const baseRot = point.rotation ?? 0;
  const copies = [];

  for (let i = 0; i < count; i += 1) {
    const angle = i * step;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    copies.push({
      xRatio: point.xRatio * cos - point.yRatio * sin,
      yRatio: point.xRatio * sin + point.yRatio * cos,
      rotation: baseRot + angle,
      isPrimary: i === 0,
      index: i,
    });
  }

  return copies;
}

/**
 * Wrap any angle difference into the shortest signed range [-PI, PI].
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function normalizeAngleDiff(a, b) {
  let diff = (a - b) % TWO_PI;
  if (diff > Math.PI) diff -= TWO_PI;
  if (diff < -Math.PI) diff += TWO_PI;
  return diff;
}

/**
 * Evaluate rotational alignment of the current N-fold symmetry axes against a target angle.
 * Accounts for rotational symmetry equivalence (every 360° / N repeats cleanly).
 * @param {number} axisAngle
 * @param {number} targetAngle
 * @param {number} symmetryOrder
 * @param {number} [toleranceDeg]
 * @returns {{
 *   errorRad: number,
 *   errorDeg: number,
 *   absErrorDeg: number,
 *   accuracy: number,
 *   isAligned: boolean,
 *   direction: -1 | 0 | 1,
 * }}
 */
function evaluateAxisAlignment(
  axisAngle,
  targetAngle,
  symmetryOrder,
  toleranceDeg = AXIS_CONFIG.alignToleranceDeg
) {
  const step = TWO_PI / Math.max(1, Math.round(symmetryOrder));
  let err = (axisAngle - targetAngle) % step;
  if (err > step * 0.5) err -= step;
  if (err < -step * 0.5) err += step;

  const errorDeg = (err * 180) / Math.PI;
  const absErrorDeg = Math.abs(errorDeg);
  const isAligned = absErrorDeg <= toleranceDeg;
  const accuracy = isAligned ? clamp(1 - absErrorDeg / toleranceDeg, 0, 1) : 0;
  // Positive error means rotated CW past target -> hint CCW (-1)
  const direction = isAligned ? 0 : (err > 0 ? -1 : 1);

  return {
    errorRad: err,
    errorDeg,
    absErrorDeg,
    accuracy,
    isAligned,
    direction,
  };
}

/**
 * Evaluate whether a shard lies validly along any active symmetry axis ray.
 * Uses perpendicular distance so validation is fair both near center and rim.
 * @param {{ xRatio: number, yRatio: number }} shard
 * @param {number} axisAngle
 * @param {number} symmetryOrder
 * @param {number} [maxDistance]
 * @returns {{
 *   isValid: boolean,
 *   nearestAxisAngle: number,
 *   closestXRatio: number,
 *   closestYRatio: number,
 *   distance: number,
 *   angularOffsetDeg: number,
 *   accuracy: number,
 * }}
 */
function evaluateShardAxisAlignment(
  shard,
  axisAngle,
  symmetryOrder,
  maxDistance = AXIS_CONFIG.shardValidDistanceRatio
) {
  const count = Math.max(1, Math.round(symmetryOrder));
  const step = TWO_PI / count;

  let bestDist = Infinity;
  let bestAngle = -Math.PI / 2 + axisAngle;
  let bestClosestX = 0;
  let bestClosestY = 0;
  let bestAngDeg = 0;

  for (let i = 0; i < count; i += 1) {
    const theta = -Math.PI / 2 + axisAngle + i * step;
    const dx = Math.cos(theta);
    const dy = Math.sin(theta);

    // Project shard onto the axis ray (clamped inside the rose radius)
    const proj = clamp(shard.xRatio * dx + shard.yRatio * dy, 0, ROSE_GEOMETRY.shardBoundaryRatio);
    const cx = dx * proj;
    const cy = dy * proj;
    const dist = Math.hypot(shard.xRatio - cx, shard.yRatio - cy);

    if (dist < bestDist) {
      bestDist = dist;
      bestAngle = theta;
      bestClosestX = cx;
      bestClosestY = cy;
      const shardAngle = Math.atan2(shard.yRatio, shard.xRatio);
      bestAngDeg = Math.abs((normalizeAngleDiff(shardAngle, theta) * 180) / Math.PI);
    }
  }

  const isValid = bestDist <= maxDistance;
  const accuracy = isValid ? clamp(1 - bestDist / maxDistance, 0, 1) : 0;

  return {
    isValid,
    nearestAxisAngle: bestAngle,
    closestXRatio: bestClosestX,
    closestYRatio: bestClosestY,
    distance: bestDist,
    angularOffsetDeg: bestAngDeg,
    accuracy,
  };
}

/**
 * Clamp a numeric value within [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Check if a swept vertical segment (prevY -> nextY) crosses a horizontal line at lineY.
 * @param {number} prevY
 * @param {number} nextY
 * @param {number} lineY
 * @returns {number | null}
 */
function getVerticalCrossingT(prevY, nextY, lineY) {
  const dy = nextY - prevY;
  if (Math.abs(dy) < 1e-7) return null;

  const crossedDown = prevY < lineY && nextY >= lineY;
  const crossedUp = prevY > lineY && nextY <= lineY;
  if (!crossedDown && !crossedUp) return null;

  return clamp((lineY - prevY) / dy, 0, 1);
}

function distancePointToSegmentSq(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 1e-10) {
    const dx = px - ax;
    const dy = py - ay;
    return { distSq: dx * dx + dy * dy, cx: ax, cy: ay };
  }
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  const dx = px - cx;
  const dy = py - cy;
  return { distSq: dx * dx + dy * dy, cx, cy };
}
class PhysicsWorld {
  constructor() {
    /** @type {number} */
    this.fixedDelta = APP_CONFIG.fixedDeltaSeconds;
    /** @type {number} */
    this.accumulator = 0;
    /** @type {number} */
    this.elapsed = 0;

    /** @type {RoseBounds} */
    this.bounds = { width: 0, height: 0, centerX: 0, centerY: 0, radius: 0 };

    /** @type {number} */
    this.symmetryOrder = DEFAULT_SYMMETRY_ORDER;
    /** @type {number} */
    this.axisAngle = 0; // Radians; 0 puts primary ray vertically at top (-PI/2)
    /** @type {number} */
    this.axisVelocity = 0;
    /** @type {number} */
    this.axisRotateInput = 0; // -1 CCW, +1 CW
    /** @type {boolean} */
    this.axisHandleHovered = false;
    /** @type {boolean} */
    this.axisHandleDragging = false;
    /** @type {number} */
    this.selectedShardIndex = 0;
    /** @type {{ x: number, y: number }} */
    this.keyboardInput = { x: 0, y: 0 };

    /** @type {MonochordStringState[]} */
    this.strings = [];
    /** @type {SymmetryShardState[]} */
    this.shards = [];
    /** @type {CollisionRipple[]} */
    this.ripples = [];
    /** Lightweight bounded sparkle mote pool for lock/hit/bounce feedback */
    this.sparkles = [];
    /** @type {CollisionEvent[]} */
    this.recentCollisions = [];
    /** @type {number} */
    this.collisionCount = 0;
    /** @type {number} */
    this.boundaryGlow = 0;
    this._divAssignedByString?.clear();
    this._divAssignedShards?.clear();
    if (this._divCandidates) this._divCandidates.length = 0;
    /** @type {string} */
    this.lastCollisionLabel = 'None';
    /** @type {number} */
    this.lastCollisionTimestamp = -10;

    // Reversing ebb and flood tide state
    /** @type {number} */
    this.tidePhase = Math.PI * 0.32; // Begin clearly inside rising Flood tide
    /** @type {number} */
    this.tideScale = 1.0; // Per-level intensity multiplier (calmer on Level 1)
    /** @type {number} */
    this.tidePeriodSeconds = TIDE_CONFIG.periodSeconds; // Per-level reversing period
    /** @type {number} */
    this.tideStrength = 0; // -1 (full Ebb) .. +1 (full Flood)
    /** @type {number} */
    this.tideDirection = 1; // -1 ebb, 0 slack, +1 flood
    /** @type {'flood' | 'ebb' | 'slack'} */
    this.tideState = 'flood';
    /** @type {Array<{ xRatio: number, yRatio: number, lengthRatio: number, speedScale: number, alpha: number }>} */
    this.tideParticles = [];

    /** Autonomous moving shard hazard/drifter (enabled on Level 3: Reversing Tides) */
    this.movingShard = null;
    /** Number of player-shard hits taken from the moving drifter on the current level */
    this.hazardHitCount = 0;

    this.initTideParticles();
    this.updateTideState(0);
    this.resetEntities();
  }

  /**
   * Configure or disable the autonomous moving shard for the current level.
   * @param {{
   *   enabled: boolean,
   *   speed?: number,
   *   radiusRatio?: number,
   *   amplitudeXRatio?: number,
   *   amplitudeYRatio?: number,
   *   knockStrength?: number,
   * } | null} cfg
   */
  setMovingShardConfig(cfg) {
    this.hazardHitCount = 0;
    if (!cfg || !cfg.enabled) {
      this.movingShard = null;
      return;
    }

    const ax = cfg.amplitudeXRatio ?? 0.60;
    const ay = cfg.amplitudeYRatio ?? 0.36;
    this.movingShard = {
      pattern: cfg.pattern ?? 'figure8',
      phase: 0,
      speed: cfg.speed ?? 0.62,
      radiusRatio: cfg.radiusRatio ?? 0.052,
      amplitudeXRatio: ax,
      amplitudeYRatio: ay,
      knockStrength: cfg.knockStrength ?? 0.42,
      xRatio: 0,
      yRatio: 0,
      vx: 0,
      vy: 0,
      rotation: 0,
      cooldown: 0,
      flash: 0,
      trail: [],
    };
  }

  /**
   * Sample normalized (xRatio, yRatio) along the moving shard's parametric path.
   * Supports 'figure8' (Lissajous), 'rose3' (3-lobe trefoil), and 'rose4' (4-lobe quatrefoil).
   * @param {number} phase
   * @param {{ pattern: string, amplitudeXRatio: number, amplitudeYRatio: number }} ms
   * @returns {{ xRatio: number, yRatio: number }}
   */
  sampleMovingShardPath(phase, ms) {
    if (ms.pattern === 'rose4') {
      // Quatrefoil harmonic curve weaving gracefully across both split lanes
      const radial = 0.34 + 0.66 * Math.cos(4 * phase);
      return {
        xRatio: Math.cos(phase) * radial * ms.amplitudeXRatio,
        yRatio: Math.sin(phase) * radial * ms.amplitudeYRatio,
      };
    }
    if (ms.pattern === 'rose3') {
      // r(theta) = cos(3 * theta) modulated slightly so center isn't over-crowded
      const radial = 0.28 + 0.72 * Math.cos(3 * phase);
      return {
        xRatio: Math.cos(phase) * radial * ms.amplitudeXRatio,
        yRatio: Math.sin(phase) * radial * ms.amplitudeYRatio,
      };
    }
    return {
      xRatio: Math.sin(phase) * ms.amplitudeXRatio,
      yRatio: Math.sin(phase * 2) * ms.amplitudeYRatio,
    };
  }

  /**
   * Advance the autonomous moving shard along its configured path,
   * modulated subtly by the reversing tide, and deflect nearby player shards.
   * @param {number} dt
   */
  updateMovingShard(dt) {
    const ms = this.movingShard;
    if (!ms) return;

    const prevX = ms.xRatio;
    const prevY = ms.yRatio;

    // Slight speed surge during strong tide peaks
    const tideBoost = 1 + Math.abs(this.tideStrength) * 0.25;
    ms.phase = (ms.phase + ms.speed * tideBoost * dt) % TWO_PI;

    const pos = this.sampleMovingShardPath(ms.phase, ms);
    const nextX = pos.xRatio;
    const nextY = pos.yRatio;

    ms.xRatio = nextX;
    ms.yRatio = nextY;
    ms.vx = dt > 0 ? (nextX - prevX) / dt : 0;
    ms.vy = dt > 0 ? (nextY - prevY) / dt : 0;
    ms.rotation = (ms.rotation + 1.45 * dt) % TWO_PI;
    ms.cooldown = Math.max(0, ms.cooldown - dt);
    ms.flash = ms.flash > 0.005 ? ms.flash * Math.exp(-4.5 * dt) : 0;

    // Trail buffer
    for (let i = ms.trail.length - 1; i >= 0; i -= 1) {
      ms.trail[i].age += dt;
      if (ms.trail[i].age > 0.42) ms.trail.splice(i, 1);
    }
    const last = ms.trail[ms.trail.length - 1];
    if (!last || Math.hypot(ms.xRatio - last.xRatio, ms.yRatio - last.yRatio) >= 0.015) {
      ms.trail.push({ xRatio: ms.xRatio, yRatio: ms.yRatio, age: 0 });
      while (ms.trail.length > 14) ms.trail.shift();
    }

    // Continuous swept collision check against every player shard (prevents fast rose3/rose4 tunneling)
    if (ms.cooldown <= 0) {
      for (const shard of this.shards) {
        const minDist = ms.radiusRatio + this.getShardCollisionRadius(shard);
        const { distSq, cx, cy } = distancePointToSegmentSq(
          shard.xRatio, shard.yRatio,
          prevX, prevY,
          nextX, nextY
        );
        if (distSq >= minDist * minDist) continue;

        const dist = Math.sqrt(distSq);
        const dx = shard.xRatio - cx;
        const dy = shard.yRatio - cy;
        const nx = dist > 1e-5 ? dx / dist : 1;
        const ny = dist > 1e-5 ? dy / dist : 0;
        const overlap = minDist - dist;

        // Separate cleanly so shards never overlap, then keep inside circular rim
        shard.xRatio += nx * overlap;
        shard.yRatio += ny * overlap;

        // Apply gentle push away from contact normal (slightly softer while dragging)
        const pushFactor = shard.dragging ? 0.45 : 1.0;
        shard.vx += nx * ms.knockStrength * pushFactor;
        shard.vy += ny * ms.knockStrength * pushFactor;
        shard.speed = Math.hypot(shard.vx, shard.vy);
        shard.hitFlash = 1.0;
        this.resolveBoundaryCollision(shard);

        ms.flash = 1.0;
        ms.cooldown = 0.28;
        this.hazardHitCount += 1;

        this.recordCollision({
          kind: 'boundary',
          shardId: shard.id,
          shardName: `${shard.name} · Drifter`,
          xRatio: cx,
          yRatio: cy,
          impactSpeed: ms.knockStrength,
          time: this.elapsed,
        });
        this.ripples.push({
          kind: 'string',
          xRatio: cx,
          yRatio: cy,
          angleRadians: 0,
          colorKey: 'ruby',
          age: 0,
          duration: 0.55,
          strength: 1.05,
          mirrored: false,
        });
        break;
      }
    }
  }

  /**
   * Populate deterministic translucent tide current streaks across the rose glass.
   */
  initTideParticles() {
    this.tideParticles = [];
    const count = TIDE_CONFIG.particleCount;
    for (let i = 0; i < count; i += 1) {
      // Golden-ratio quasirandom distribution so streaks stay evenly balanced
      const fx = ((i * 0.61803398875) % 1) * 1.6 - 0.8;
      const fy = ((i * 0.38196601125 + 0.17) % 1) * 1.44 - 0.72;
      const len = 0.08 + ((i * 0.29) % 1) * 0.11;
      const spd = 0.75 + ((i * 0.43) % 1) * 0.55;
      const alpha = 0.28 + ((i * 0.37) % 1) * 0.44;
      this.tideParticles.push({
        xRatio: fx,
        yRatio: fy,
        lengthRatio: len,
        speedScale: spd,
        alpha,
      });
    }
  }

  /**
   * Advance the reversing ebb/flood sinusoidal tide cycle and update particle streams.
   * @param {number} dt
   */
  updateTideState(dt) {
    if (dt > 0) {
      const period = Math.max(4, this.tidePeriodSeconds);
      this.tidePhase = (this.tidePhase + (TWO_PI / period) * dt) % TWO_PI;
    }

    const strength = Math.sin(this.tidePhase) * this.tideScale;
    this.tideStrength = strength;
    const slackThreshold = Math.min(TIDE_CONFIG.slackThreshold, this.tideScale * 0.25);

    if (strength > slackThreshold) {
      this.tideDirection = 1;
      this.tideState = 'flood';
    } else if (strength < -slackThreshold) {
      this.tideDirection = -1;
      this.tideState = 'ebb';
    } else {
      this.tideDirection = 0;
      this.tideState = 'slack';
    }

    if (dt > 0) {
      const driftSpeed = strength * TIDE_CONFIG.particleBaseSpeed;
      for (const p of this.tideParticles) {
        p.xRatio += driftSpeed * p.speedScale * dt;
        const limit = ROSE_GEOMETRY.shardBoundaryRatio + 0.14;
        if (p.xRatio > limit) p.xRatio = -limit;
        if (p.xRatio < -limit) p.xRatio = limit;
      }
    }
  }

  /**
   * Immediately switch between Flood (→) and Ebb (←) peak current states.
   * @returns {'flood' | 'ebb'}
   */
  flipTide() {
    if (this.tideStrength >= 0) {
      this.tidePhase = Math.PI * 1.5; // Peak Ebb (←)
    } else {
      this.tidePhase = Math.PI * 0.5; // Peak Flood (→)
    }
    this.updateTideState(0);
    return this.tideState === 'ebb' ? 'ebb' : 'flood';
  }

  /**
   * Force a specific tide phase angle (useful for deterministic testing & tuning).
   * @param {'flood' | 'ebb' | 'slack'} state
   */
  setTideState(state) {
    if (state === 'flood') this.tidePhase = Math.PI * 0.5;
    else if (state === 'ebb') this.tidePhase = Math.PI * 1.5;
    else this.tidePhase = 0;
    this.updateTideState(0);
  }

  /**
   * Scale tide intensity cleanly per puzzle level (e.g. calm 0.22 on Level 1).
   * @param {number} scale
   */
  setTideScale(scale) {
    this.tideScale = clamp(scale, 0, 1.5);
    this.updateTideState(0);
  }

  /**
   * Override the reversing ebb/flood tide cycle period in seconds (faster on Level 2+).
   * @param {number | null} seconds
   */
  setTidePeriod(seconds) {
    this.tidePeriodSeconds = seconds && seconds > 0 ? seconds : TIDE_CONFIG.periodSeconds;
  }

  /**
   * Populate monochord strings, movable symmetry shards, and effect buffers from defaults.
   */
  resetEntities() {
    this.strings = MONOCHORD_STRINGS.map((def) => ({
      ...def,
      amplitude: 0,
      phase: 0,
      glow: 0,
      pluckPointX: 0,
      hovered: false,
      dragOffsetY: 0,
      dragPosT: 0.5,
      pluckCount: 0,
      dividerShardId: null,
      divisionPoint: null,
      detectedRatio: null,
      lastLockedSegRatio: null,
      ratioLockFlash: 0,
      wholeSegment: createSegmentState(),
      leftSegment: createSegmentState(),
      rightSegment: createSegmentState(),
    }));

    this.shards = INITIAL_SHARDS.map((def) => ({
      ...def,
      prevXRatio: def.xRatio,
      prevYRatio: def.yRatio,
      vx: 0,
      vy: 0,
      speed: 0,
      targetXRatio: def.xRatio,
      targetYRatio: def.yRatio,
      hovered: false,
      dragging: false,
      isMoving: false,
      touchingBoundary: false,
      dividingStringId: null,
      axisValid: true,
      axisAlignment: evaluateShardAxisAlignment(def, this.axisAngle, this.symmetryOrder),
      hitFlash: 0,
      boundaryFlash: 0,
      trail: [],
      stringCooldowns: {},
    }));

    this.selectedShardIndex = 0;
    this.keyboardInput = { x: 0, y: 0 };
    this.axisVelocity = 0;
    this.axisRotateInput = 0;
    this.axisHandleDragging = false;
    this.axisHandleHovered = false;
    this.ripples = [];
    this.sparkles = [];
    this.recentCollisions = [];
    this.collisionCount = 0;
    this.boundaryGlow = 0;
    this._divAssignedByString?.clear();
    this._divAssignedShards?.clear();
    if (this._divCandidates) this._divCandidates.length = 0;
    this.lastCollisionLabel = 'None';
    this.lastCollisionTimestamp = -10;
    this.hazardHitCount = 0;

    // Evaluate initial shard divider placement & axis validity cleanly
    this.updateStringDivisions();
    this.updateShardAxisValidity();
  }

  /**
   * Recompute valid/invalid symmetry-axis alignment state for every shard.
   */
  updateShardAxisValidity() {
    for (const shard of this.shards) {
      const result = evaluateShardAxisAlignment(shard, this.axisAngle, this.symmetryOrder);
      shard.axisAlignment = result;
      shard.axisValid = result.isValid;
    }
  }

  /**
   * Set the rotational input direction (-1 CCW, 0 none, +1 CW) applied smoothly in `fixedStep`.
   * @param {number} dir
   */
  setAxisRotateInput(dir) {
    this.axisRotateInput = clamp(dir, -1, 1);
  }

  /**
   * Set the symmetry axis angle directly in radians (used by drag handle or puzzle initialization).
   * @param {number} angleRadians
   */
  setAxisAngle(angleRadians) {
    this.axisAngle = angleRadians % TWO_PI;
    this.updateShardAxisValidity();
  }

  /**
   * Rotate the symmetry axes by a relative delta in radians.
   * @param {number} deltaRadians
   */
  rotateAxesBy(deltaRadians) {
    this.setAxisAngle(this.axisAngle + deltaRadians);
  }

  /**
   * Return normalized coordinates of the draggable outer-rim axis rotation handle.
   * @returns {{ xRatio: number, yRatio: number }}
   */
  getAxisHandlePosition() {
    const theta = -Math.PI / 2 + this.axisAngle;
    const r = ROSE_GEOMETRY.shardBoundaryRatio;
    return {
      xRatio: Math.cos(theta) * r,
      yRatio: Math.sin(theta) * r,
    };
  }

  /**
   * Hit-test whether a normalized pointer point lies on the outer-rim axis rotation knob.
   * @param {number} xRatio
   * @param {number} yRatio
   * @returns {boolean}
   */
  hitTestAxisHandle(xRatio, yRatio, toleranceMultiplier = 1) {
    const handle = this.getAxisHandlePosition();
    return Math.hypot(xRatio - handle.xRatio, yRatio - handle.yRatio) <= AXIS_CONFIG.handleHitRadiusRatio * toleranceMultiplier;
  }

  /**
   * Recompute centered rose window layout metrics from logical canvas dimensions.
   * Adapts smoothly across desktop, ultrawide, tablet, portrait phone, and short landscape screens.
   * @param {number} width
   * @param {number} height
   * @returns {RoseBounds}
   */
  setViewport(width, height) {
    const safeWidth = Math.max(1, width);
    const safeHeight = Math.max(1, height);
    const minDim = Math.min(safeWidth, safeHeight);

    let radius = minDim * ROSE_GEOMETRY.paddingFactor;
    if (safeHeight <= 520) {
      // Short landscape phones (e.g. 667x375, 844x390): leave clean room for slim top/bottom HUD
      const availH = Math.max(150, safeHeight - 104);
      radius = Math.min(safeWidth * 0.40, availH * 0.48);
    } else if (safeWidth < 520 && safeHeight > safeWidth) {
      // Narrow portrait phones (e.g. 360x740, 390x844): maximize playable rose width safely
      const availH = Math.max(200, safeHeight - 168);
      radius = Math.min(safeWidth * 0.445, availH * 0.46);
    }

    this.bounds = {
      width: safeWidth,
      height: safeHeight,
      centerX: safeWidth * 0.5,
      centerY: safeHeight * 0.5,
      radius: Math.max(72, radius),
    };

    return this.bounds;
  }

  /**
   * Get the currently selected shard.
   * @returns {SymmetryShardState | null}
   */
  getSelectedShard() {
    return this.shards[this.selectedShardIndex] ?? null;
  }

  /**
   * Set the live keyboard directional input vector applied smoothly in `fixedStep`.
   * @param {number} dirX
   * @param {number} dirY
   */
  setKeyboardMoveVector(dirX, dirY) {
    if (dirX === 0 && dirY === 0) {
      this.keyboardInput.x = 0;
      this.keyboardInput.y = 0;
      return;
    }
    const len = Math.hypot(dirX, dirY);
    this.keyboardInput.x = dirX / len;
    this.keyboardInput.y = dirY / len;
  }

  beginShardDrag(index, targetXRatio, targetYRatio) {
    const shard = this.shards[index];
    if (!shard) return;

    this.selectedShardIndex = index;
    shard.dragging = true;
    const clamped = this.clampInsideWindow(targetXRatio, targetYRatio, this.getShardCollisionRadius(shard));
    shard.targetXRatio = clamped.xRatio;
    shard.targetYRatio = clamped.yRatio;
  }

  setShardDragTarget(index, targetXRatio, targetYRatio) {
    const shard = this.shards[index];
    if (!shard) return;

    if (!Number.isFinite(targetXRatio) || !Number.isFinite(targetYRatio)) return;
    const clamped = this.clampInsideWindow(
      targetXRatio,
      targetYRatio,
      this.getShardCollisionRadius(shard)
    );
    shard.targetXRatio = clamped.xRatio;
    shard.targetYRatio = clamped.yRatio;
  }

  endShardDrag(index) {
    const shard = this.shards[index];
    if (!shard) return;

    shard.dragging = false;
    shard.targetXRatio = shard.xRatio;
    shard.targetYRatio = shard.yRatio;
  }

  getShardCollisionRadius(shard) {
    return shard.sizeRatio * INTERACTION_CONFIG.shardCollisionRadiusScale;
  }

  cycleSymmetryOrder() {
    const currentIdx = SYMMETRY_ORDERS.indexOf(this.symmetryOrder);
    const nextIdx = (currentIdx + 1) % SYMMETRY_ORDERS.length;
    this.symmetryOrder = SYMMETRY_ORDERS[nextIdx];
    this.updateShardAxisValidity();
    return this.symmetryOrder;
  }

  cycleSelectedShard(direction = 1) {
    if (this.shards.length === 0) return null;
    this.selectedShardIndex =
      (this.selectedShardIndex + direction + this.shards.length) % this.shards.length;
    return this.getSelectedShard();
  }

  clampInsideWindow(xRatio, yRatio, marginRatio = 0) {
    const maxR = Math.max(0.08, ROSE_GEOMETRY.shardBoundaryRatio - marginRatio);
    const dist = Math.hypot(xRatio, yRatio);
    if (dist <= maxR || dist === 0) {
      return { xRatio, yRatio };
    }
    const scale = maxR / dist;
    return { xRatio: xRatio * scale, yRatio: yRatio * scale };
  }

  moveShardTo(index, targetXRatio, targetYRatio, options = {}) {
    const shard = this.shards[index];
    if (!shard) return false;

    const safeX = Number.isFinite(targetXRatio) ? targetXRatio : shard.xRatio;
    const safeY = Number.isFinite(targetYRatio) ? targetYRatio : shard.yRatio;
    const dt = options.dt ?? this.fixedDelta;
    const pluckOnCross = options.pluckOnCross ?? true;
    const resolveOverlaps = options.resolveOverlaps ?? true;

    shard.prevXRatio = shard.xRatio;
    shard.prevYRatio = shard.yRatio;
    shard.xRatio = safeX;
    shard.yRatio = safeY;
    shard.targetXRatio = safeX;
    shard.targetYRatio = safeY;

    const hitBoundary = this.resolveBoundaryCollision(shard);
    if (resolveOverlaps) {
      // Pin the explicitly moved shard at its exact coordinate while separating free overlapping shards
      this.resolveShardShardCollisions(2, index);
    }

    if (dt > 0) {
      shard.vx = (shard.xRatio - shard.prevXRatio) / dt;
      shard.vy = (shard.yRatio - shard.prevYRatio) / dt;
      shard.speed = Math.hypot(shard.vx, shard.vy);
      shard.isMoving = shard.speed > 0.015;
    }

    this.updateStringDivisions();
    this.updateShardAxisValidity();
    if (pluckOnCross) {
      this.detectStringCollisions(shard, shard.prevXRatio, shard.prevYRatio);
    }

    if (shard.speed >= INTERACTION_CONFIG.trailMinSpeed) {
      this.pushTrailPoint(shard);
    }

    return hitBoundary || Math.hypot(shard.xRatio - shard.prevXRatio, shard.yRatio - shard.prevYRatio) > 0.0001;
  }

  /**
   * Separate any overlapping player shards with weighted positional projection
   * and gentle relative-velocity bounce, then keep every shard inside the rim.
   * @param {number} [iterations]
   * @param {number} [pinnedIndex] Optional shard index held strictly fixed (e.g. explicit placement)
   */
  resolveShardShardCollisions(iterations = 2, pinnedIndex = -1) {
    const count = this.shards.length;
    if (count < 2) return 0;
    let totalResolved = 0;

    for (let iter = 0; iter < iterations; iter += 1) {
      for (let i = 0; i < count; i += 1) {
        for (let j = i + 1; j < count; j += 1) {
          const a = this.shards[i];
          const b = this.shards[j];
          const minDist = this.getShardCollisionRadius(a) + this.getShardCollisionRadius(b);
          const dx = b.xRatio - a.xRatio;
          const dy = b.yRatio - a.yRatio;
          const dist = Math.hypot(dx, dy);
          if (dist >= minDist) continue;

          const nx = dist > 1e-6 ? dx / dist : (i % 2 === 0 ? 1 : -1);
          const ny = dist > 1e-6 ? dy / dist : 0;
          const overlap = minDist - dist;

          let wA = 0.5;
          let wB = 0.5;
          if (i === pinnedIndex) {
            wA = 0;
            wB = 1;
          } else if (j === pinnedIndex) {
            wA = 1;
            wB = 0;
          } else {
            const aAnchored = a.dragging || a.dividingStringId !== null;
            const bAnchored = b.dragging || b.dividingStringId !== null;
            if (aAnchored && !bAnchored) {
              wA = 0.15;
              wB = 0.85;
            } else if (bAnchored && !aAnchored) {
              wA = 0.85;
              wB = 0.15;
            }
          }

          a.xRatio -= nx * overlap * wA;
          a.yRatio -= ny * overlap * wA;
          b.xRatio += nx * overlap * wB;
          b.yRatio += ny * overlap * wB;

          // Remove closing velocity softly along contact normal to prevent sticking/jitter
          if (iter === 0) {
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const restitution = 0.25;
              const impulse = -(1 + restitution) * vn;
              a.vx -= impulse * nx * wA;
              a.vy -= impulse * ny * wA;
              b.vx += impulse * nx * wB;
              b.vy += impulse * ny * wB;
              a.speed = Math.hypot(a.vx, a.vy);
              b.speed = Math.hypot(b.vx, b.vy);
            }
          }

          // Guarantee neither separated shard leaves the circular rose window;
          // if one gets pinned against the rim, transfer the remaining overlap to the other shard
          const aHit = wA > 0 ? this.resolveBoundaryCollision(a) : false;
          const bHit = wB > 0 ? this.resolveBoundaryCollision(b) : false;
          if (aHit || bHit) {
            const dx2 = b.xRatio - a.xRatio;
            const dy2 = b.yRatio - a.yRatio;
            const dist2 = Math.hypot(dx2, dy2);
            if (dist2 < minDist) {
              const rem = minDist - dist2;
              const nx2 = dist2 > 1e-6 ? dx2 / dist2 : nx;
              const ny2 = dist2 > 1e-6 ? dy2 / dist2 : ny;
              if (bHit && !aHit && i !== pinnedIndex) {
                a.xRatio -= nx2 * rem;
                a.yRatio -= ny2 * rem;
                this.resolveBoundaryCollision(a);
              } else if (aHit && !bHit && j !== pinnedIndex) {
                b.xRatio += nx2 * rem;
                b.yRatio += ny2 * rem;
                this.resolveBoundaryCollision(b);
              }
            }
          }
          totalResolved += 1;
        }
      }
    }

    return totalResolved;
  }

  rotateSelectedShard(deltaRadians) {
    const shard = this.getSelectedShard();
    if (!shard) return;
    shard.rotation = (shard.rotation + deltaRadians) % TWO_PI;
  }

  /**
   * Associate shards positioned near monochord strings as active movable divider bridges.
   * Updates `divisionPoint`, detects exact harmonic ratios, and triggers lock feedback.
   */
  updateStringDivisions() {
    const attachR = INTERACTION_CONFIG.bridgeAttachThresholdRatio;
    const releaseR = INTERACTION_CONFIG.bridgeReleaseThresholdRatio;
    const minP = INTERACTION_CONFIG.bridgeMinDivision;
    const maxP = INTERACTION_CONFIG.bridgeMaxDivision;

    // Clear per-shard divider tags first; reassign with hysteresis + globally closest pairs
    for (const shard of this.shards) {
      shard.dividingStringId = null;
    }

    // Reuse scratch collections to avoid Map/Set/Array allocations every 60Hz frame
    const assignedByString = this._divAssignedByString ?? (this._divAssignedByString = new Map());
    const assignedShardIds = this._divAssignedShards ?? (this._divAssignedShards = new Set());
    const candidates = this._divCandidates ?? (this._divCandidates = []);
    assignedByString.clear();
    assignedShardIds.clear();
    candidates.length = 0;

    // Pass 1: Keep existing divider pins still within release hysteresis zone
    for (let sIdx = 0; sIdx < this.strings.length; sIdx += 1) {
      const str = this.strings[sIdx];
      if (!str.dividerShardId) continue;
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (xHalfRatio <= 0.05) continue;
      let current = null;
      for (let j = 0; j < this.shards.length; j += 1) {
        if (this.shards[j].id === str.dividerShardId) {
          current = this.shards[j];
          break;
        }
      }
      if (!current || assignedShardIds.has(current.id)) continue;
      const dy = Math.abs(current.yRatio - str.yRatio);
      const inSpan = Math.abs(current.xRatio) <= xHalfRatio * 0.94;
      if (dy <= releaseR && inSpan) {
        assignedByString.set(str.id, current);
        assignedShardIds.add(current.id);
      }
    }

    // Pass 2: Match remaining free shards to their globally nearest string inside attachR
    const selectedId = this.shards[this.selectedShardIndex]?.id ?? null;
    for (let sIdx = 0; sIdx < this.strings.length; sIdx += 1) {
      const str = this.strings[sIdx];
      if (assignedByString.has(str.id)) continue;
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (xHalfRatio <= 0.05) continue;
      for (let j = 0; j < this.shards.length; j += 1) {
        const shard = this.shards[j];
        if (assignedShardIds.has(shard.id)) continue;
        const dy = Math.abs(shard.yRatio - str.yRatio);
        const inSpan = Math.abs(shard.xRatio) <= xHalfRatio * 0.94;
        if (dy <= attachR && inSpan) {
          candidates.push({ str, shard, dy, isSelected: shard.id === selectedId });
        }
      }
    }
    if (candidates.length > 1) {
      candidates.sort((a, b) => {
        const diff = a.dy - b.dy;
        if (Math.abs(diff) > 1e-4) return diff;
        return (b.isSelected ? 1 : 0) - (a.isSelected ? 1 : 0);
      });
    }
    for (let i = 0; i < candidates.length; i += 1) {
      const cand = candidates[i];
      if (assignedByString.has(cand.str.id) || assignedShardIds.has(cand.shard.id)) continue;
      assignedByString.set(cand.str.id, cand.shard);
      assignedShardIds.add(cand.shard.id);
    }

    for (const str of this.strings) {
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (xHalfRatio <= 0.05) continue;
      const chosenShard = assignedByString.get(str.id) ?? null;

      if (chosenShard) {
        const wasUndivided = str.dividerShardId === null;
        str.dividerShardId = chosenShard.id;
        chosenShard.dividingStringId = str.id;

        const rawP = Number.isFinite(chosenShard.xRatio)
          ? (chosenShard.xRatio + xHalfRatio) / (2 * xHalfRatio)
          : 0.5;
        const clampedP = clamp(rawP, minP, maxP);
        str.divisionPoint = clampedP;

        const ratioMatch = detectHarmonicRatio(clampedP);
        str.detectedRatio = ratioMatch;

        if (wasUndivided && str.wholeSegment.peakEnvelope > 0.004) {
          // Transfer open-string energy smoothly into divided segments
          const amp = clamp(str.wholeSegment.peakEnvelope / INTERACTION_CONFIG.stringMaxAmplitudeRatio, 0.2, 0.9);
          exciteSegment(str.leftSegment, amp * 0.85, 0.5, INTERACTION_CONFIG.stringMaxAmplitudeRatio);
          exciteSegment(str.rightSegment, amp * 0.85, 0.5, INTERACTION_CONFIG.stringMaxAmplitudeRatio);
          resetSegment(str.wholeSegment);
        }

        // Fire crisp ratio-lock visual pulse once on entering an exact harmonic division
        if (ratioMatch.isExact) {
          if (str.lastLockedSegRatio !== ratioMatch.segRatio) {
            str.lastLockedSegRatio = ratioMatch.segRatio;
            str.ratioLockFlash = 1.0;
            const bridgeX = -xHalfRatio + ratioMatch.targetP * (2 * xHalfRatio);
            this.recordCollision({
              kind: 'ratio',
              shardId: chosenShard.id,
              shardName: chosenShard.name,
              stringId: str.id,
              stringLabel: str.label,
              ratioLabel: `${ratioMatch.segRatio} ${ratioMatch.interval}`,
              xRatio: bridgeX,
              yRatio: str.yRatio,
              impactSpeed: chosenShard.speed,
              time: this.elapsed,
            });
            this.pushRipple({
              kind: 'ratio',
              xRatio: bridgeX,
              yRatio: str.yRatio,
              angleRadians: 0,
              colorKey: 'amber',
              age: 0,
              duration: INTERACTION_CONFIG.rippleDuration * 1.15,
              strength: 1.0,
              mirrored: true,
            });
            this.emitSparkles(bridgeX, str.yRatio, 'amber', 8);
          }
        } else {
          str.lastLockedSegRatio = null;
        }
      } else {
        // Released back to undivided whole string
        if (str.dividerShardId !== null) {
          const carry = Math.max(str.leftSegment.peakEnvelope, str.rightSegment.peakEnvelope);
          if (carry > 0.004) {
            const strength = clamp(carry / INTERACTION_CONFIG.stringMaxAmplitudeRatio, 0.2, 0.8);
            exciteSegment(str.wholeSegment, strength, str.divisionPoint ?? 0.5, INTERACTION_CONFIG.stringMaxAmplitudeRatio);
          }
          resetSegment(str.leftSegment);
          resetSegment(str.rightSegment);
        }
        str.dividerShardId = null;
        str.divisionPoint = null;
        str.detectedRatio = null;
        str.lastLockedSegRatio = null;
      }
    }
  }

  /**
   * Detect and resolve collision between a shard and the circular rose window rim.
   * @param {SymmetryShardState} shard
   * @returns {boolean}
   */
  resolveBoundaryCollision(shard) {
    if (!Number.isFinite(shard.xRatio) || !Number.isFinite(shard.yRatio)) {
      shard.xRatio = 0;
      shard.yRatio = 0;
      shard.vx = 0;
      shard.vy = 0;
      shard.speed = 0;
    }
    const collisionR = this.getShardCollisionRadius(shard);
    const maxCenterR = Math.max(0.08, ROSE_GEOMETRY.shardBoundaryRatio - collisionR);
    const dist = Math.hypot(shard.xRatio, shard.yRatio);

    if (dist < maxCenterR) {
      shard.touchingBoundary = false;
      return false;
    }

    const nx = dist > 0 ? shard.xRatio / dist : 0;
    const ny = dist > 0 ? shard.yRatio / dist : -1;

    shard.xRatio = nx * maxCenterR;
    shard.yRatio = ny * maxCenterR;

    const vn = shard.vx * nx + shard.vy * ny;
    const wasTouching = shard.touchingBoundary;
    shard.touchingBoundary = true;

    if (vn > 0.04) {
      const impactSpeed = vn;
      const restitution = shard.dragging ? 0.0 : INTERACTION_CONFIG.boundaryRestitution;
      shard.vx -= (1 + restitution) * vn * nx;
      shard.vy -= (1 + restitution) * vn * ny;
      shard.speed = Math.hypot(shard.vx, shard.vy);

      const strength = clamp(impactSpeed * 1.1, 0.35, 1.0);
      shard.boundaryFlash = Math.max(shard.boundaryFlash, strength);
      shard.hitFlash = Math.max(shard.hitFlash, strength * 0.75);
      this.boundaryGlow = Math.max(this.boundaryGlow, strength);

      if (!wasTouching || impactSpeed > 0.25) {
        const contactX = nx * ROSE_GEOMETRY.shardBoundaryRatio;
        const contactY = ny * ROSE_GEOMETRY.shardBoundaryRatio;
        this.recordCollision({
          kind: 'boundary',
          shardId: shard.id,
          shardName: shard.name,
          xRatio: contactX,
          yRatio: contactY,
          impactSpeed,
          time: this.elapsed,
        });
        this.pushRipple({
          kind: 'boundary',
          xRatio: contactX,
          yRatio: contactY,
          angleRadians: Math.atan2(ny, nx),
          colorKey: shard.colorKey,
          age: 0,
          duration: INTERACTION_CONFIG.rippleDuration * 0.9,
          strength,
          mirrored: true,
        });
        this.emitSparkles(contactX, contactY, shard.colorKey, 6);
      }
    } else if (!shard.dragging && vn > 0) {
      shard.vx -= vn * nx;
      shard.vy -= vn * ny;
    }

    return true;
  }

  /**
   * Continuous swept collision detection between shard motion path and monochord strings.
   * @param {SymmetryShardState} shard
   * @param {number} prevX
   * @param {number} prevY
   * @returns {MonochordStringState[]}
   */
  detectStringCollisions(shard, prevX, prevY) {
    const struck = [];
    const hitR = this.getShardCollisionRadius(shard);

    for (const str of this.strings) {
      const cooldown = shard.stringCooldowns[str.id] ?? 0;
      if (cooldown > 0) continue;

      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      const tCross = getVerticalCrossingT(prevY, shard.yRatio, str.yRatio);
      let contactX = shard.xRatio;
      let hit = false;

      if (tCross !== null) {
        contactX = prevX + (shard.xRatio - prevX) * tCross;
        hit = Math.abs(contactX) <= xHalfRatio + hitR * 0.65;
      } else if (str.dividerShardId !== shard.id) {
        // Avoid spurious graze plucks while a shard is already seated as this string's bridge pin
        const distToLine = Math.abs(shard.yRatio - str.yRatio);
        const prevDistToLine = Math.abs(prevY - str.yRatio);
        if (distToLine < prevDistToLine && distToLine <= hitR * 0.55 && Math.abs(shard.xRatio) <= xHalfRatio + hitR * 0.5) {
          hit = true;
          contactX = clamp(shard.xRatio, -xHalfRatio, xHalfRatio);
        }
      }

      if (!hit) continue;

      const clampedContactX = clamp(contactX, -xHalfRatio, xHalfRatio);
      const normX = xHalfRatio > 0 ? clampedContactX / xHalfRatio : 0;
      const impactSpeed = Math.max(0.18, Math.abs(shard.vy), shard.speed * 0.6);
      const strength = clamp(0.45 + impactSpeed * 0.55, 0.45, 1.15);

      this.pluckString(str.id, strength, normX);
      shard.stringCooldowns[str.id] = INTERACTION_CONFIG.stringCollisionCooldown;
      shard.hitFlash = Math.max(shard.hitFlash, clamp(strength * 0.9, 0.5, 1.0));

      if (!shard.dragging && Math.abs(shard.vy) > 0.05) {
        shard.vy *= 1 - INTERACTION_CONFIG.stringBounceFactor;
        shard.speed = Math.hypot(shard.vx, shard.vy);
      }

      this.recordCollision({
        kind: 'string',
        shardId: shard.id,
        shardName: shard.name,
        stringId: str.id,
        stringLabel: str.label,
        xRatio: clampedContactX,
        yRatio: str.yRatio,
        impactSpeed,
        time: this.elapsed,
      });

      this.pushRipple({
        kind: 'string',
        xRatio: clampedContactX,
        yRatio: str.yRatio,
        angleRadians: 0,
        colorKey: str.colorKey,
        age: 0,
        duration: INTERACTION_CONFIG.rippleDuration,
        strength,
        mirrored: true,
      });
      this.emitSparkles(clampedContactX, str.yRatio, str.colorKey, 5);

      struck.push(str);
    }

    return struck;
  }

  pushTrailPoint(shard) {
    const last = shard.trail[shard.trail.length - 1];
    if (last && Math.hypot(shard.xRatio - last.xRatio, shard.yRatio - last.yRatio) < 0.012) {
      return;
    }
    shard.trail.push({ xRatio: shard.xRatio, yRatio: shard.yRatio, age: 0 });
    while (shard.trail.length > INTERACTION_CONFIG.trailMaxPoints) {
      shard.trail.shift();
    }
  }

  /**
   * Emit a small bounded burst of glowing stained-glass sparkle motes.
   * Caps total pool size at 48 so animation performance stays flat at 60+ FPS.
   * @param {number} xRatio
   * @param {number} yRatio
   * @param {string} colorKey
   * @param {number} [count]
   */
  emitSparkles(xRatio, yRatio, colorKey, count = 8) {
    const MAX_SPARKLES = 48;
    for (let i = 0; i < count; i += 1) {
      if (this.sparkles.length >= MAX_SPARKLES) {
        this.sparkles.shift();
      }
      const angle = (i / count) * TWO_PI + (this.elapsed * 2.3);
      const spd = 0.22 + (i % 3) * 0.14;
      this.sparkles.push({
        xRatio,
        yRatio,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        sizeRatio: 0.008 + (i % 2) * 0.005,
        colorKey,
        age: 0,
        duration: 0.48 + (i % 3) * 0.12,
      });
    }
  }

  /**
   * Push a ripple while capping the active ripple list at 24 for flat frame cost.
   * @param {CollisionRipple} ripple
   */
  pushRipple(ripple) {
    if (this.ripples.length >= 24) {
      this.ripples.shift();
    }
    this.ripples.push(ripple);
  }

  recordCollision(event) {
    this.collisionCount += 1;
    this.lastCollisionTimestamp = this.elapsed;
    if (event.kind === 'boundary') {
      this.lastCollisionLabel = `${event.shardName} · Rim`;
    } else if (event.kind === 'ratio') {
      this.lastCollisionLabel = `Ratio ${event.ratioLabel}`;
    } else {
      this.lastCollisionLabel = `${event.shardName} · ${event.stringLabel}`;
    }
    this.recentCollisions.push(event);
    if (this.recentCollisions.length > 16) {
      this.recentCollisions.shift();
    }
  }

  /**
   * Pluck a monochord string realistically.
   * When divided by a shard bridge, excites the plucked segment at its true
   * shorter-length frequency (plus subtle sympathetic vibration in the other segment).
   * @param {string | number} identifier
   * @param {number} [strength]
   * @param {number} [pluckPointX]   -1..1 along the full chord
   * @param {{ bothSegments?: boolean }} [options]
   * @returns {MonochordStringState | null}
   */
  pluckString(identifier, strength = 0.85, pluckPointX = 0, options = {}) {
    const str = typeof identifier === 'number'
      ? this.strings[identifier]
      : this.strings.find((s) => s.id === identifier);
    if (!str) return null;

    const clampedStrength = clamp(strength, 0.15, 1.2);
    const normX = clamp(pluckPointX, -0.92, 0.92);
    const pluckT = (normX + 1) * 0.5;
    const maxAmp = INTERACTION_CONFIG.stringMaxAmplitudeRatio;

    str.pluckPointX = normX;
    str.dragOffsetY = 0;
    str.dragPosT = pluckT;
    str.pluckCount += 1;
    str.glow = Math.max(str.glow, clamp(clampedStrength, 0.3, 1.0));

    if (str.divisionPoint !== null) {
      const p = str.divisionPoint;
      if (options.bothSegments || Math.abs(pluckT - p) < 0.025) {
        exciteSegment(str.leftSegment, clampedStrength, 0.5, maxAmp);
        exciteSegment(str.rightSegment, clampedStrength, 0.5, maxAmp);
      } else if (pluckT < p) {
        const localT = clamp(pluckT / p, 0.08, 0.92);
        exciteSegment(str.leftSegment, clampedStrength, localT, maxAmp);
        // Gentle sympathetic excitation crossing the bridge node
        exciteSegment(str.rightSegment, clampedStrength * 0.32, 0.48, maxAmp);
      } else {
        const localT = clamp((pluckT - p) / (1 - p), 0.08, 0.92);
        exciteSegment(str.rightSegment, clampedStrength, localT, maxAmp);
        exciteSegment(str.leftSegment, clampedStrength * 0.32, 0.48, maxAmp);
      }
      resetSegment(str.wholeSegment);
    } else {
      exciteSegment(str.wholeSegment, clampedStrength, pluckT, maxAmp);
    }

    str.amplitude = maxAmp * clampedStrength;
    str.phase = Math.PI * 0.5;
    return str;
  }

  /**
   * Pluck whichever monochord string is vertically closest to the selected shard.
   * @returns {MonochordStringState | null}
   */
  pluckNearestToSelectedShard() {
    const shard = this.getSelectedShard();
    if (!shard || this.strings.length === 0) return null;

    let best = this.strings[0];
    let bestDist = Math.abs(shard.yRatio - best.yRatio);
    for (let i = 1; i < this.strings.length; i += 1) {
      const d = Math.abs(shard.yRatio - this.strings[i].yRatio);
      if (d < bestDist) {
        best = this.strings[i];
        bestDist = d;
      }
    }

    const { xHalfRatio } = getChordHalfSpan(best.yRatio);
    const normX = xHalfRatio > 0 ? clamp(shard.xRatio / xHalfRatio, -0.9, 0.9) : 0;
    const contactX = normX * xHalfRatio;
    this.ripples.push({
      kind: 'string',
      xRatio: contactX,
      yRatio: best.yRatio,
      angleRadians: 0,
      colorKey: best.colorKey,
      age: 0,
      duration: INTERACTION_CONFIG.rippleDuration,
      strength: 0.9,
      mirrored: false,
    });
    return this.pluckString(best.id, 0.9, normX, { bothSegments: best.divisionPoint !== null });
  }

  hitTestShard(xRatio, yRatio, toleranceMultiplier = 1) {
    for (let i = this.shards.length - 1; i >= 0; i -= 1) {
      const shard = this.shards[i];
      const hitR = shard.sizeRatio * 1.24 * toleranceMultiplier;
      if (Math.hypot(xRatio - shard.xRatio, yRatio - shard.yRatio) <= hitR) {
        return i;
      }
    }
    return -1;
  }

  hitTestString(xRatio, yRatio, toleranceMultiplier = 1) {
    let best = null;
    let bestDist = INTERACTION_CONFIG.stringHitThresholdRatio * toleranceMultiplier;

    for (const str of this.strings) {
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (Math.abs(xRatio) > xHalfRatio + 0.02 * toleranceMultiplier) continue;
      const d = Math.abs(yRatio - str.yRatio);
      if (d < bestDist) {
        bestDist = d;
        best = str;
      }
    }

    return best;
  }

  updateHover(xRatio, yRatio, inside) {
    for (const shard of this.shards) shard.hovered = false;
    for (const str of this.strings) str.hovered = false;
    this.axisHandleHovered = false;
    if (!inside) return;

    if (this.hitTestAxisHandle(xRatio, yRatio)) {
      this.axisHandleHovered = true;
      return;
    }

    const shardIdx = this.hitTestShard(xRatio, yRatio);
    if (shardIdx !== -1) {
      this.shards[shardIdx].hovered = true;
      return;
    }

    const str = this.hitTestString(xRatio, yRatio);
    if (str) str.hovered = true;
  }

  step(dtSeconds) {
    const clampedDt = clamp(dtSeconds, 0, APP_CONFIG.maxFrameDeltaSeconds);
    this.accumulator += clampedDt;

    while (this.accumulator >= this.fixedDelta) {
      this.fixedStep(this.fixedDelta);
      this.accumulator -= this.fixedDelta;
    }
  }

  fixedStep(dt) {
    this.elapsed += dt;

    // 0. Advance reversing ebb/flood tide current cycle & ribbons
    this.updateTideState(dt);
    // 0a. Advance autonomous moving shard drifter (Level 3: Reversing Tides)
    this.updateMovingShard(dt);

    // 0b. Smooth keyboard rotation for adjustable symmetry axes
    if (!this.axisHandleDragging) {
      if (this.axisRotateInput !== 0) {
        const targetVel = this.axisRotateInput * AXIS_CONFIG.keyboardRotateSpeed;
        const blend = clamp(1 - Math.exp(-AXIS_CONFIG.rotateDamping * dt), 0, 1);
        this.axisVelocity += (targetVel - this.axisVelocity) * blend;
      } else {
        this.axisVelocity *= Math.exp(-AXIS_CONFIG.rotateDamping * dt);
        if (Math.abs(this.axisVelocity) < 0.004) this.axisVelocity = 0;
      }
      if (this.axisVelocity !== 0) {
        this.axisAngle = (this.axisAngle + this.axisVelocity * dt) % TWO_PI;
      }
    }

    const shardDrag = Math.exp(-INTERACTION_CONFIG.shardDamping * dt);
    const flashDecay = Math.exp(-5.0 * dt);
    const tideAccel = this.tideStrength * TIDE_CONFIG.maxShardAccel;

    // 1. Update shards (smooth motion, tide current force, boundary collisions, trails)
    let anyShardMoved = false;
    this.shards.forEach((shard, idx) => {
      shard.prevXRatio = shard.xRatio;
      shard.prevYRatio = shard.yRatio;

      // Zero-allocation cooldown decrement (replaces Object.keys allocation per shard per frame)
      for (const strId in shard.stringCooldowns) {
        if (shard.stringCooldowns[strId] > 0) {
          shard.stringCooldowns[strId] = Math.max(0, shard.stringCooldowns[strId] - dt);
        }
      }

      if (shard.dragging) {
        const dx = shard.targetXRatio - shard.xRatio;
        const dy = shard.targetYRatio - shard.yRatio;
        let desiredVx = dx * INTERACTION_CONFIG.shardDragStiffness + tideAccel * TIDE_CONFIG.dragBiasFactor;
        let desiredVy = dy * INTERACTION_CONFIG.shardDragStiffness;
        const desiredSpeed = Math.hypot(desiredVx, desiredVy);
        if (desiredSpeed > INTERACTION_CONFIG.shardDragMaxSpeed) {
          const s = INTERACTION_CONFIG.shardDragMaxSpeed / desiredSpeed;
          desiredVx *= s;
          desiredVy *= s;
        }
        shard.vx = desiredVx;
        shard.vy = desiredVy;
      } else if (
        idx === this.selectedShardIndex &&
        (this.keyboardInput.x !== 0 || this.keyboardInput.y !== 0)
      ) {
        shard.vx += (this.keyboardInput.x * INTERACTION_CONFIG.shardAccel + tideAccel * 0.45) * dt;
        shard.vy += this.keyboardInput.y * INTERACTION_CONFIG.shardAccel * dt;
        const spd = Math.hypot(shard.vx, shard.vy);
        if (spd > INTERACTION_CONFIG.shardMaxSpeed) {
          const s = INTERACTION_CONFIG.shardMaxSpeed / spd;
          shard.vx *= s;
          shard.vy *= s;
        }
      } else {
        // Free shards drift visibly with the tide; bridge-seated shards hold steady with fret grip
        const grip = shard.dividingStringId !== null ? TIDE_CONFIG.bridgeGripFactor : 1.0;
        shard.vx += tideAccel * grip * dt;
        shard.vx *= shardDrag;
        shard.vy *= shardDrag;
        if (Math.abs(shard.vx) < 0.002 && Math.abs(tideAccel * grip) < 0.01) shard.vx = 0;
        if (Math.abs(shard.vy) < 0.002) shard.vy = 0;
      }

      shard.xRatio += shard.vx * dt;
      shard.yRatio += shard.vy * dt;
      shard.speed = Math.hypot(shard.vx, shard.vy);
      shard.isMoving = shard.speed > 0.02;

      this.resolveBoundaryCollision(shard);
      if (shard.xRatio !== shard.prevXRatio || shard.yRatio !== shard.prevYRatio) {
        anyShardMoved = true;
        this.detectStringCollisions(shard, shard.prevXRatio, shard.prevYRatio);
      }

      for (let t = shard.trail.length - 1; t >= 0; t -= 1) {
        shard.trail[t].age += dt;
        if (shard.trail[t].age > 0.34) {
          shard.trail.splice(t, 1);
        }
      }
      if (shard.speed >= INTERACTION_CONFIG.trailMinSpeed) {
        this.pushTrailPoint(shard);
      }

      shard.hitFlash = shard.hitFlash > 0.005 ? shard.hitFlash * flashDecay : 0;
      shard.boundaryFlash = shard.boundaryFlash > 0.005 ? shard.boundaryFlash * flashDecay : 0;
    });

    // 1b. Resolve shard-to-shard overlaps only when at least one shard moved (skips idle frames)
    if (anyShardMoved || this.movingShard !== null) {
      this.resolveShardShardCollisions(2);
    }

    // 2. Refresh shard-to-string division bridges, exact ratios & axis validity
    this.updateStringDivisions();
    this.updateShardAxisValidity();

    // 3. Decay rim highlight
    this.boundaryGlow = this.boundaryGlow > 0.004 ? this.boundaryGlow * Math.exp(-3.8 * dt) : 0;

    // 4. Advance realistic multi-harmonic waves + gentle sympathetic tide current hum
    const tideMag = Math.abs(this.tideStrength);
    const tideExcite = tideMag > TIDE_CONFIG.stringExciteThreshold
      ? (tideMag - TIDE_CONFIG.stringExciteThreshold) / (1 - TIDE_CONFIG.stringExciteThreshold)
      : 0;

    for (const str of this.strings) {
      if (tideExcite > 0) {
        // Gentle sustained breathing swell excited by the flowing tide current
        const harmonicPulse = 0.72 + 0.28 * Math.sin(this.elapsed * 2.1 + str.yRatio * 5.0);
        const addAmp = TIDE_CONFIG.stringSympathyRate * tideExcite * harmonicPulse * dt;
        const capAmp = 0.0075 * tideExcite;

        if (str.divisionPoint !== null) {
          if (str.leftSegment.modes[0].amplitude < capAmp) {
            str.leftSegment.modes[0].amplitude += addAmp;
            str.leftSegment.peakEnvelope = Math.max(str.leftSegment.peakEnvelope, str.leftSegment.modes[0].amplitude);
          }
          if (str.rightSegment.modes[0].amplitude < capAmp) {
            str.rightSegment.modes[0].amplitude += addAmp;
            str.rightSegment.peakEnvelope = Math.max(str.rightSegment.peakEnvelope, str.rightSegment.modes[0].amplitude);
          }
        } else if (str.wholeSegment.modes[0].amplitude < capAmp) {
          str.wholeSegment.modes[0].amplitude += addAmp;
          str.wholeSegment.peakEnvelope = Math.max(str.wholeSegment.peakEnvelope, str.wholeSegment.modes[0].amplitude);
        }
      }

      if (str.divisionPoint !== null) {
        const leftSum = stepSegment(str.leftSegment, str.visualHz, str.divisionPoint, dt);
        const rightSum = stepSegment(str.rightSegment, str.visualHz, 1 - str.divisionPoint, dt);
        str.amplitude = Math.max(leftSum, rightSum);
        str.phase = str.leftSegment.modes[0].phase;
        str.glow = Math.max(str.leftSegment.glow, str.rightSegment.glow);
      } else {
        str.amplitude = stepSegment(str.wholeSegment, str.visualHz, 1.0, dt);
        str.phase = str.wholeSegment.modes[0].phase;
        str.glow = str.wholeSegment.glow;
      }

      str.ratioLockFlash = str.ratioLockFlash > 0.004 ? str.ratioLockFlash * Math.exp(-2.8 * dt) : 0;
    }

    // 5. Advance & expire collision / ratio-lock ripples via O(1) swap-remove
    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.age += dt;
      if (r.age >= r.duration) {
        const lastIdx = this.ripples.length - 1;
        if (i !== lastIdx) this.ripples[i] = this.ripples[lastIdx];
        this.ripples.pop();
      }
    }

    // 6. Advance & expire glowing glass sparkle motes via O(1) swap-remove
    for (let i = this.sparkles.length - 1; i >= 0; i -= 1) {
      const sp = this.sparkles[i];
      sp.age += dt;
      if (sp.age >= sp.duration) {
        const lastIdx = this.sparkles.length - 1;
        if (i !== lastIdx) this.sparkles[i] = this.sparkles[lastIdx];
        this.sparkles.pop();
        continue;
      }
      sp.xRatio += sp.vx * dt;
      sp.yRatio += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
    }
  }

  /**
   * Aggregate harmonic energy (0..1) across all monochord strings for glowing glass bloom.
   * @returns {number}
   */
  getTotalHarmonicEnergy() {
    let sum = 0;
    for (const str of this.strings) {
      sum += str.glow;
    }
    return clamp(sum / Math.max(1, this.strings.length * 0.45), 0, 1);
  }

  /**
   * Collect all strings currently locked onto an exact harmonic ratio.
   * @returns {MonochordStringState[]}
   */
  getExactRatioStrings() {
    return this.strings.filter((s) => s.detectedRatio?.isExact);
  }

  isInsideWindow(x, y) {
    const polar = cartesianToPolar(x, y, this.bounds);
    return polar.radiusNormalized <= ROSE_GEOMETRY.outerRimRatio;
  }

  getActiveStringCount() {
    let count = 0;
    for (const str of this.strings) {
      if (str.amplitude > 0.0005 || str.dragOffsetY !== 0) count += 1;
    }
    return count;
  }

  getDividedStringCount() {
    let count = 0;
    for (const str of this.strings) {
      if (str.divisionPoint !== null) count += 1;
    }
    return count;
  }

  reset() {
    this.accumulator = 0;
    this.elapsed = 0;
    this.symmetryOrder = DEFAULT_SYMMETRY_ORDER;
    this.axisAngle = 0;
    this.axisVelocity = 0;
    this.axisRotateInput = 0;
    this.axisHandleDragging = false;
    this.axisHandleHovered = false;
    this.tidePhase = Math.PI * 0.32;
    this.initTideParticles();
    this.updateTideState(0);
    this.resetEntities();
  }
}


  return { exciteSegment, stepSegment, sampleSegmentDisplacement, detectHarmonicRatio, cartesianToPolar, polarToCartesian, canvasToNormalized, normalizedToCanvas, getChordHalfSpan, getShardSymmetryCopies, normalizeAngleDiff, evaluateAxisAlignment, evaluateShardAxisAlignment, clamp, getVerticalCrossingT, PhysicsWorld };
  });

  __define('js/core/settings.js', function (__require) {
/**
 * Persistent settings manager for Kaleido Monochord.
 * Stores audio, display, and gameplay preferences across browser sessions
 * using localStorage with safe fallback when storage is unavailable.
 */
const { DEFAULT_SYMMETRY_ORDER, SYMMETRY_ORDERS } = __require('js/config.js');
const SETTINGS_STORAGE_KEY = 'kaleido_monochord_settings_v1';
const DEFAULT_SETTINGS = Object.freeze({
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
class SettingsManager {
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


  return { SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS, SettingsManager };
  });

  __define('js/core/puzzle.js', function (__require) {
/**
 * Exact string ratio puzzle engine for Kaleido Monochord.
 * Pure logic module (no DOM dependencies) evaluating shard division points
 * against exact harmonic ratios, tracking hold-to-lock progress, awarding
 * precision-scaled rewards, and managing level progression.
 */
const { clamp, evaluateAxisAlignment } = __require('js/physics/physics.js');
const PROGRESS_STORAGE_KEY = 'kaleido_monochord_progress_v1';
const PUZZLE_CONFIG = Object.freeze({
  lockTolerance: 0.020, // Normalized fraction of string length (±2%)
  perfectTolerance: 0.006, // Precision threshold for perfect bonus
  nearThreshold: 0.16, // Distance at which proximity glow & hint activate
  holdSeconds: 0.50, // Steady hold time required to lock a target
  holdDecayRate: 1.8, // Decay speed when sliding off target
  baseTargetReward: 100,
  perfectBonus: 50,
  axisAlignBonus: 100,
  levelClearBonus: 250,
  maxAccuracyBonus: 200,
  maxTimeBonus: 300,
  threeStarAccuracy: 0.90,
  twoStarAccuracy: 0.72,
});

/**
 * Progressive stained-glass harmonic puzzles with misaligned symmetry axes.
 * Every target uses an exact rational monochord division p = L_left / L_total.
 */
const PUZZLE_LEVELS = Object.freeze([
  Object.freeze({
    id: 'lvl-1',
    name: 'Calm Symmetry',
    description: 'Move a shard onto String 3 at 1:1 and level the rose axis.',
    difficulty: 1,
    difficultyLabel: 'Calm',
    accentKey: 'emerald',
    roseLayout: 'calm',
    tideScale: 0.20,
    tidePeriodSeconds: 16.0,
    timeLimitSeconds: 90,
    parTimeSeconds: 25,
    lockTolerance: 0.022,
    holdSeconds: 0.48,
    guided: true,
    initialAxisOffsetDeg: 10,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't1-1', stringId: 'str-3', stringKey: '3', targetP: 1 / 2, segRatio: '1:1', interval: 'Octave', pitchRatio: '2:1' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-2',
    name: 'Twin Resonance',
    description: 'Balance split-lane targets (S2 2:1 & S5 1:2) and align the axis before time runs out.',
    difficulty: 2,
    difficultyLabel: 'Steady',
    accentKey: 'sapphire',
    roseLayout: 'simple',
    splitLanes: true,
    tideScale: 0.72,
    tidePeriodSeconds: 12.5,
    timeLimitSeconds: 75,
    parTimeSeconds: 36,
    lockTolerance: 0.018,
    holdSeconds: 0.60,
    guided: false,
    initialAxisOffsetDeg: -20,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't2-1', stringId: 'str-2', stringKey: '2', lane: 'upper', targetP: 2 / 3, segRatio: '2:1', interval: 'Fifth', pitchRatio: '3:2' }),
      Object.freeze({ id: 't2-2', stringId: 'str-5', stringKey: '5', lane: 'lower', targetP: 1 / 3, segRatio: '1:2', interval: 'Fifth', pitchRatio: '3:2' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-3',
    name: 'Reversing Tides',
    description: 'Time 3 ratio targets (S1 3:1, S3 4:1, S6 1:1) amid strong alternating tides and a moving shard.',
    difficulty: 3,
    difficultyLabel: 'Dynamic',
    accentKey: 'teal',
    roseLayout: 'ornate',
    tideScale: 1.05,
    tidePeriodSeconds: 9.2,
    timeLimitSeconds: 65,
    parTimeSeconds: 40,
    maxHazardHits: 5,
    lockTolerance: 0.016,
    holdSeconds: 0.70,
    movingShard: Object.freeze({
      enabled: true,
      speed: 0.58,
      radiusRatio: 0.052,
      amplitudeXRatio: 0.60,
      amplitudeYRatio: 0.36,
      knockStrength: 0.40,
    }),
    guided: false,
    initialAxisOffsetDeg: 26,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't3-1', stringId: 'str-1', stringKey: '1', targetP: 3 / 4, segRatio: '3:1', interval: 'Fourth', pitchRatio: '4:3' }),
      Object.freeze({ id: 't3-2', stringId: 'str-3', stringKey: '3', targetP: 4 / 5, segRatio: '4:1', interval: 'Major 3rd', pitchRatio: '5:4' }),
      Object.freeze({ id: 't3-3', stringId: 'str-6', stringKey: '6', targetP: 1 / 2, segRatio: '1:1', interval: 'Octave', pitchRatio: '2:1' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-4',
    name: 'Broken Axis',
    description: 'Steer the severely broken -36° axis and lock 3 ratios around a complex trefoil shard.',
    difficulty: 4,
    difficultyLabel: 'Complex',
    accentKey: 'ruby',
    roseLayout: 'ornate',
    tideScale: 1.28,
    tidePeriodSeconds: 7.6,
    timeLimitSeconds: 56,
    parTimeSeconds: 38,
    maxHazardHits: 4,
    lockTolerance: 0.014,
    holdSeconds: 0.78,
    axisDriftRate: 0.028, // Gentle creep (~1.6°/s) while misaligned; stops once aligned
    movingShard: Object.freeze({
      enabled: true,
      pattern: 'rose3',
      speed: 0.74,
      radiusRatio: 0.054,
      amplitudeXRatio: 0.62,
      amplitudeYRatio: 0.62,
      knockStrength: 0.46,
    }),
    guided: false,
    initialAxisOffsetDeg: -36,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't4-1', stringId: 'str-2', stringKey: '2', targetP: 3 / 5, segRatio: '3:2', interval: 'Major 6th', pitchRatio: '5:3' }),
      Object.freeze({ id: 't4-2', stringId: 'str-4', stringKey: '4', targetP: 1 / 4, segRatio: '1:3', interval: 'Fourth', pitchRatio: '4:3' }),
      Object.freeze({ id: 't4-3', stringId: 'str-5', stringKey: '5', targetP: 5 / 6, segRatio: '5:1', interval: 'Minor 3rd', pitchRatio: '6:5' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-5',
    name: 'Monochord Mastery',
    description: 'Master split lanes, reversing tides, +42° drifting axis, and a 4-lobe shard across 3 final ratios.',
    difficulty: 5,
    difficultyLabel: 'Master',
    accentKey: 'amber',
    roseLayout: 'ornate',
    splitLanes: true,
    tideScale: 1.48,
    tidePeriodSeconds: 6.4,
    timeLimitSeconds: 50,
    parTimeSeconds: 35,
    maxHazardHits: 3,
    lockTolerance: 0.012,
    holdSeconds: 0.84,
    axisDriftRate: 0.042,
    movingShard: Object.freeze({
      enabled: true,
      pattern: 'rose4',
      speed: 0.86,
      radiusRatio: 0.056,
      amplitudeXRatio: 0.64,
      amplitudeYRatio: 0.64,
      knockStrength: 0.50,
    }),
    guided: false,
    initialAxisOffsetDeg: 42,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't5-1', stringId: 'str-1', stringKey: '1', lane: 'upper', targetP: 1 / 5, segRatio: '1:4', interval: 'Major 3rd', pitchRatio: '5:4' }),
      Object.freeze({ id: 't5-2', stringId: 'str-3', stringKey: '3', lane: 'upper', targetP: 2 / 5, segRatio: '2:3', interval: 'Major 6th', pitchRatio: '5:3' }),
      Object.freeze({ id: 't5-3', stringId: 'str-6', stringKey: '6', lane: 'lower', targetP: 3 / 5, segRatio: '3:2', interval: 'Major 6th', pitchRatio: '5:3' }),
    ]),
  }),
]);
const CAMPAIGN_TIME_LIMIT_SECONDS = PUZZLE_LEVELS.reduce(
  (sum, lvl) => sum + (lvl.timeLimitSeconds ?? 0),
  0
);

/**
 * Evaluate the explicit win / lose outcome of the current level.
 * Priority: victory takes precedence if solved simultaneously on final frame.
 * @param {{
 *   levelSolved: boolean,
 *   allComplete: boolean,
 *   timeLimitSeconds: number | null,
 *   elapsedSeconds: number,
 *   hazardHits: number,
 *   maxHazardHits: number | null,
 * }} ctx
 * @returns {'playing' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'}
 */
function evaluateLevelOutcome(ctx) {
  if (ctx.levelSolved) {
    return ctx.allComplete ? 'grand_victory' : 'victory';
  }
  if (ctx.timeLimitSeconds !== null && ctx.elapsedSeconds >= ctx.timeLimitSeconds) {
    return 'timeout';
  }
  if (ctx.maxHazardHits !== null && ctx.hazardHits >= ctx.maxHazardHits) {
    return 'shattered';
  }
  return 'playing';
}

/**
 * Evaluate exact mathematical alignment of a division point p against a target ratio.
 * @param {number | null} divisionPoint
 * @param {number} targetP
 * @param {number} [tolerance]
 * @returns {{
 *   hasDivider: boolean,
 *   error: number,
 *   absError: number,
 *   centsOffset: number,
 *   accuracy: number,
 *   proximity: number,
 *   isAligned: boolean,
 *   isPerfect: boolean,
 *   direction: -1 | 0 | 1,
 * }}
 */
function evaluateTargetRatio(
  divisionPoint,
  targetP,
  tolerance = PUZZLE_CONFIG.lockTolerance
) {
  if (divisionPoint === null || !Number.isFinite(divisionPoint)) {
    return {
      hasDivider: false,
      error: 0,
      absError: Infinity,
      centsOffset: 0,
      accuracy: 0,
      proximity: 0,
      isAligned: false,
      isPerfect: false,
      direction: 0,
    };
  }

  const safeP = clamp(divisionPoint, 0.01, 0.99);
  const error = safeP - targetP;
  const absError = Math.abs(error);

  const largerActual = Math.max(safeP, 1 - safeP);
  const largerTarget = Math.max(targetP, 1 - targetP);
  const centsOffset = 1200 * Math.log2(largerTarget / largerActual);

  const isAligned = absError <= tolerance;
  const isPerfect = absError <= PUZZLE_CONFIG.perfectTolerance;
  const accuracy = isAligned ? clamp(1 - absError / tolerance, 0, 1) : 0;
  const proximity = clamp(1 - absError / PUZZLE_CONFIG.nearThreshold, 0, 1);
  const direction = isAligned ? 0 : (error < 0 ? 1 : -1); // +1 means move right toward target

  return {
    hasDivider: true,
    error,
    absError,
    centsOffset,
    accuracy,
    proximity,
    isAligned,
    isPerfect,
    direction,
  };
}

/**
 * Compute reward points for locking a target based on exactness accuracy.
 * @param {number} accuracy
 * @param {boolean} isPerfect
 * @returns {number}
 */
function calculateTargetReward(accuracy, isPerfect) {
  const precisionPoints = Math.round(accuracy * 50);
  return PUZZLE_CONFIG.baseTargetReward + precisionPoints + (isPerfect ? PUZZLE_CONFIG.perfectBonus : 0);
}

/**
 * Compute completion bonus points scaled by average accuracy and completion time.
 * Works consistently on both timed and untimed levels.
 * @param {{
 *   accuracy: number,
 *   elapsedSeconds: number | null,
 *   parTimeSeconds: number,
 *   timeLimitSeconds?: number | null,
 *   levelIndex: number,
 * }} ctx
 * @returns {{ clearBonus: number, accuracyBonus: number, timeBonus: number, totalBonus: number }}
 */
function calculateCompletionBonus(ctx) {
  const safeAccuracy = clamp(Number.isFinite(ctx.accuracy) ? ctx.accuracy : 0, 0, 1);
  const clearBonus = PUZZLE_CONFIG.levelClearBonus * (ctx.levelIndex + 1);
  const accuracyBonus = Math.round(safeAccuracy * PUZZLE_CONFIG.maxAccuracyBonus);

  let timeBonus = 0;
  if (ctx.elapsedSeconds !== null && Number.isFinite(ctx.elapsedSeconds) && ctx.elapsedSeconds >= 0) {
    const par = Math.max(1, Number.isFinite(ctx.parTimeSeconds) ? ctx.parTimeSeconds : 30);
    const windowSec = ctx.timeLimitSeconds && ctx.timeLimitSeconds > 0
      ? ctx.timeLimitSeconds
      : par * 2;
    const timeRatio = clamp(1 - ctx.elapsedSeconds / windowSec, 0, 1);
    const speedMult = ctx.elapsedSeconds <= par ? 1.0 : 0.75;
    timeBonus = Math.round(timeRatio * PUZZLE_CONFIG.maxTimeBonus * speedMult);
  }

  return {
    clearBonus,
    accuracyBonus,
    timeBonus,
    totalBonus: clearBonus + accuracyBonus + timeBonus,
  };
}

/**
 * Compute earned star rating (1..3) from accuracy, completion time vs par, and hazard hits.
 * @param {{
 *   accuracy: number,
 *   elapsedSeconds: number | null,
 *   parTimeSeconds: number,
 *   hazardHits?: number,
 * }} ctx
 * @returns {1 | 2 | 3}
 */
function calculateStarRating(ctx) {
  const safeAcc = clamp(Number.isFinite(ctx.accuracy) ? ctx.accuracy : 0, 0, 1);
  const hits = Number.isFinite(ctx.hazardHits) ? ctx.hazardHits : 0;
  const hasTime = ctx.elapsedSeconds !== null && Number.isFinite(ctx.elapsedSeconds) && ctx.elapsedSeconds >= 0;
  const withinPar = hasTime ? ctx.elapsedSeconds <= ctx.parTimeSeconds : true;

  if (safeAcc >= PUZZLE_CONFIG.threeStarAccuracy && withinPar && hits === 0) {
    return 3;
  }
  if (safeAcc >= PUZZLE_CONFIG.twoStarAccuracy || (hasTime && withinPar)) {
    return 2;
  }
  return 1;
}

/**
 * Stateful puzzle progression controller.
 */
class PuzzleEngine {
  /**
   * @param {{ storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null }} [options]
   */
  constructor(options = {}) {
    this.storage = options.storage !== undefined
      ? options.storage
      : (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null);

    this.levelIndex = 0;
    this.score = 0;
    this.levelRunScoreStart = 0;
    this.completedCount = 0;
    this.allComplete = false;
    this.levelSolved = false;
    this.celebrationTimer = 0;
    this.lastRewardMessage = '';
    this.lastRewardTimer = 0;

    // Progression & unlock tracking (Level 1 unlocked by default)
    this.highestUnlockedIndex = 0;
    this.levelCompleted = new Array(PUZZLE_LEVELS.length).fill(false);
    this.bestScores = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestStars = new Array(PUZZLE_LEVELS.length).fill(0);
    /** @type {Array<number | null>} */
    this.bestTimes = new Array(PUZZLE_LEVELS.length).fill(null);
    this.bestAccuracies = new Array(PUZZLE_LEVELS.length).fill(0);
    /** @type {null | {
     *   levelIndex: number,
     *   accuracy: number,
     *   accuracyPct: number,
     *   elapsedSeconds: number | null,
     *   parTimeSeconds: number,
     *   stars: 1 | 2 | 3,
     *   clearBonus: number,
     *   accuracyBonus: number,
     *   timeBonus: number,
     *   totalBonus: number,
     *   runScore: number,
     *   isNewBestScore: boolean,
     *   isNewBestStars: boolean,
     * }} */
    this.lastCompletionSummary = null;

    /** @type {Array<{
     *   id: string, stringId: string, stringKey: string, targetP: number,
     *   segRatio: string, interval: string, pitchRatio: string,
     *   lockProgress: number, locked: boolean, awarded: boolean,
     *   flash: number, rewardPoints: number,
     *   evaluation: ReturnType<typeof evaluateTargetRatio>,
     * }>} */
    this.targets = [];
    /** @type {{
     *   targetAngleRad: number,
     *   initialOffsetDeg: number,
     *   isAligned: boolean,
     *   awarded: boolean,
     *   errorDeg: number,
     *   absErrorDeg: number,
     *   accuracy: number,
     *   direction: -1 | 0 | 1,
     *   flash: number,
     * }} */
    this.axisChallenge = {
      targetAngleRad: 0,
      initialOffsetDeg: 0,
      isAligned: true,
      awarded: false,
      errorDeg: 0,
      absErrorDeg: 0,
      accuracy: 1,
      direction: 0,
      flash: 0,
    };

    this.loadProgress();
    this.loadLevel(0);
  }

  /**
   * Load persisted unlock progress safely (ignores missing/blocked storage).
   */
  loadProgress() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Number.isInteger(parsed.highestUnlockedIndex)) {
        this.highestUnlockedIndex = clamp(parsed.highestUnlockedIndex, 0, PUZZLE_LEVELS.length - 1);
      }
      if (Array.isArray(parsed.levelCompleted)) {
        this.levelCompleted = PUZZLE_LEVELS.map((_, i) => Boolean(parsed.levelCompleted[i]));
      }
      if (Array.isArray(parsed.bestScores)) {
        this.bestScores = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestScores[i]);
          return Number.isFinite(val) && val > 0 ? Math.round(val) : 0;
        });
      }
      if (Array.isArray(parsed.bestStars)) {
        this.bestStars = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestStars[i]);
          return Number.isFinite(val) ? clamp(Math.floor(val), 0, 3) : 0;
        });
      }
      if (Array.isArray(parsed.bestTimes)) {
        this.bestTimes = PUZZLE_LEVELS.map((_, i) => {
          const rawVal = parsed.bestTimes[i];
          if (rawVal === null || rawVal === undefined) return null;
          const val = Number(rawVal);
          return Number.isFinite(val) && val > 0 ? Math.round(val * 10) / 10 : null;
        });
      }
      if (Array.isArray(parsed.bestAccuracies)) {
        this.bestAccuracies = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestAccuracies[i]);
          return Number.isFinite(val) ? clamp(val, 0, 1) : 0;
        });
      }
    } catch {
      // Ignore storage access errors cleanly
    }
  }

  /**
   * Persist unlock progress safely.
   */
  saveProgress() {
    if (!this.storage) return;
    try {
      this.storage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          highestUnlockedIndex: this.highestUnlockedIndex,
          levelCompleted: this.levelCompleted,
          bestScores: this.bestScores,
          bestStars: this.bestStars,
          bestTimes: this.bestTimes,
          bestAccuracies: this.bestAccuracies,
        })
      );
    } catch {
      // Ignore storage write errors cleanly
    }
  }

  /**
   * Check whether a given 0-based level index is currently unlocked.
   * @param {number} index
   * @returns {boolean}
   */
  isLevelUnlocked(index) {
    return Number.isInteger(index) &&
      index >= 0 &&
      index < PUZZLE_LEVELS.length &&
      index <= this.highestUnlockedIndex;
  }

  /**
   * Jump directly to a level only if it has been unlocked via progression.
   * @param {number} index
   * @returns {boolean} True if selected, false if locked/out of range
   */
  selectLevel(index) {
    if (!this.isLevelUnlocked(index)) return false;
    this.allComplete = false;
    this.loadLevel(index);
    return true;
  }

  /**
   * Build card metadata for all 5 levels to render the Level Selection Screen.
   */
  getLevelSummaryList() {
    return PUZZLE_LEVELS.map((level, index) => ({
      index,
      number: index + 1,
      id: level.id,
      name: level.name,
      description: level.description,
      difficulty: level.difficulty,
      difficultyLabel: level.difficultyLabel,
      accentKey: level.accentKey ?? 'amber',
      roseLayout: level.roseLayout ?? 'ornate',
      targetCount: level.targets.length,
      timeLimitSeconds: level.timeLimitSeconds ?? null,
      parTimeSeconds: level.parTimeSeconds ?? 30,
      splitLanes: Boolean(level.splitLanes),
      hasMovingShard: Boolean(level.movingShard?.enabled),
      hasAxisDrift: Boolean(level.axisDriftRate && level.axisDriftRate > 0),
      unlocked: this.isLevelUnlocked(index),
      completed: Boolean(this.levelCompleted[index]),
      bestScore: this.bestScores[index] ?? 0,
      bestStars: this.bestStars[index] ?? 0,
      bestTime: this.bestTimes[index] ?? null,
      bestAccuracy: this.bestAccuracies[index] ?? 0,
      isCurrent: index === this.levelIndex,
    }));
  }

  getUnlockedCount() {
    return Math.min(PUZZLE_LEVELS.length, this.highestUnlockedIndex + 1);
  }

  getCompletedCount() {
    let count = 0;
    for (const done of this.levelCompleted) {
      if (done) count += 1;
    }
    return count;
  }

  getTotalStars() {
    let sum = 0;
    for (const stars of this.bestStars) {
      sum += clamp(Math.floor(stars || 0), 0, 3);
    }
    return sum;
  }

  getMaxTotalStars() {
    return PUZZLE_LEVELS.length * 3;
  }

  getTotalBestScore() {
    let sum = 0;
    for (const s of this.bestScores) {
      sum += Number.isFinite(s) && s > 0 ? Math.round(s) : 0;
    }
    return sum;
  }

  /**
   * Clear all saved unlock progress back to Level 1 only.
   */
  resetProgress() {
    this.highestUnlockedIndex = 0;
    this.levelCompleted = new Array(PUZZLE_LEVELS.length).fill(false);
    this.bestScores = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestStars = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestTimes = new Array(PUZZLE_LEVELS.length).fill(null);
    this.bestAccuracies = new Array(PUZZLE_LEVELS.length).fill(0);
    this.lastCompletionSummary = null;
    if (this.storage) {
      try {
        this.storage.removeItem(PROGRESS_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    this.restartAll();
  }

  getParTimeSeconds() {
    return this.getCurrentLevel().parTimeSeconds ?? 30;
  }

  getInitialAxisAngleRad() {
    const deg = this.getCurrentLevel().initialAxisOffsetDeg ?? 0;
    return (deg * Math.PI) / 180;
  }

  /**
   * Rose-window visual layout preset for the current level ('calm', 'simple', or 'ornate').
   * @returns {'calm' | 'simple' | 'ornate'}
   */
  getRoseLayout() {
    return this.getCurrentLevel().roseLayout ?? 'ornate';
  }

  /**
   * Tide current intensity multiplier for the current level (calm on Level 1).
   * @returns {number}
   */
  getTideScale() {
    return this.getCurrentLevel().tideScale ?? 1.0;
  }

  /**
   * Optional per-level tide cycle period override (faster reversing tide on Level 2+).
   * @returns {number | null}
   */
  getTidePeriodSeconds() {
    return this.getCurrentLevel().tidePeriodSeconds ?? null;
  }

  /**
   * Optional maximum moving-shard collision hits allowed before failure (null = unlimited).
   * @returns {number | null}
   */
  getMaxHazardHits() {
    return this.getCurrentLevel().maxHazardHits ?? null;
  }

  /**
   * Optional countdown time limit in seconds (null for relaxed untimed levels).
   * @returns {number | null}
   */
  getTimeLimitSeconds() {
    return this.getCurrentLevel().timeLimitSeconds ?? null;
  }

  /**
   * Whether the current level renders the split upper/lower twin resonance lanes.
   * @returns {boolean}
   */
  hasSplitLanes() {
    return Boolean(this.getCurrentLevel().splitLanes);
  }

  /**
   * Active lock tolerance for the current level (tighter on harder levels).
   * @returns {number}
   */
  getLockTolerance() {
    return this.getCurrentLevel().lockTolerance ?? PUZZLE_CONFIG.lockTolerance;
  }

  /**
   * Active hold-to-lock duration for the current level (longer on harder levels).
   * @returns {number}
   */
  getHoldSeconds() {
    return this.getCurrentLevel().holdSeconds ?? PUZZLE_CONFIG.holdSeconds;
  }

  /**
   * Optional autonomous moving shard configuration for the current level.
   * @returns {object | null}
   */
  getMovingShardConfig() {
    return this.getCurrentLevel().movingShard ?? null;
  }

  /**
   * Optional gentle drift rate (rad/s) applied while the symmetry axis is misaligned.
   * @returns {number}
   */
  getAxisDriftRate() {
    return this.getCurrentLevel().axisDriftRate ?? 0;
  }

  /**
   * Produce step-by-step guided coaching text & cue target for Level 1 (or concise goal otherwise).
   * @returns {{
   *   step: number,
   *   totalSteps: number,
   *   text: string,
   *   cueTargetId: string | null,
   *   highlightAxisKnob: boolean,
   * }}
   */
  getGuidedHint() {
    const level = this.getCurrentLevel();
    if (this.levelSolved) {
      return {
        step: 3,
        totalSteps: 3,
        text: this.allComplete
          ? 'Grand Harmony achieved — click Replay to play again.'
          : `${level.name} complete! Press Enter or click Next.`,
        cueTargetId: null,
        highlightAxisKnob: false,
      };
    }

    if (!level.guided) {
      const remaining = this.targets.filter((t) => !t.locked).length;
      let text;
      if (remaining === 0 && !this.axisChallenge.isAligned) {
        text = this.targets.length === 2
          ? 'Both targets locked — align the rose axis to 0°!'
          : `All ${this.targets.length} targets locked — align the rose axis to 0°!`;
      } else if (level.splitLanes) {
        text = remaining === 2
          ? 'Split lanes · Lock upper S2 (2:1) & lower S5 (1:2) against the tide'
          : 'One lane locked — hold the opposite lane ratio steady!';
      } else if (level.movingShard?.pattern === 'rose4') {
        text = remaining > 0
          ? `Monochord Mastery · ${remaining} ratio${remaining > 1 ? 's' : ''} left — balance tides, axis & shard!`
          : `All final ratios locked — align the +${level.initialAxisOffsetDeg}° axis for mastery!`;
      } else if (level.movingShard?.pattern === 'rose3') {
        text = remaining > 0
          ? `Broken Axis · Align ${level.initialAxisOffsetDeg}° axis & lock ${remaining} ratio${remaining > 1 ? 's' : ''} (tight ${level.timeLimitSeconds}s limit)`
          : 'All ratios locked — repair the broken axis to 0°!';
      } else if (level.movingShard?.enabled) {
        text = remaining > 0
          ? `Reversing Tides · Lock ${remaining} remaining target${remaining > 1 ? 's' : ''} — watch the moving shard`
          : `All 3 ratios locked — align the +${level.initialAxisOffsetDeg}° axis to 0°!`;
      } else {
        text = level.description;
      }
      return {
        step: 0,
        totalSteps: 0,
        text,
        cueTargetId: this.targets.find((t) => !t.locked)?.id ?? null,
        highlightAxisKnob: !this.axisChallenge.isAligned && remaining === 0,
      };
    }

    // Guided 3-step onboarding flow for Level 1: Calm Symmetry
    const first = this.targets[0];
    if (first && !first.locked) {
      if (!first.evaluation.hasDivider) {
        return {
          step: 1,
          totalSteps: 3,
          text: `Step 1/3 · Drag Amber Prism or press S/Down onto String ${first.stringKey}`,
          cueTargetId: first.id,
          highlightAxisKnob: false,
        };
      }
      return {
        step: 2,
        totalSteps: 3,
        text: first.evaluation.isAligned
          ? `Step 2/3 · Hold steady to lock ${first.segRatio} (${first.interval})…`
          : `Step 2/3 · Slide along String ${first.stringKey} to the glowing ${first.segRatio} center notch`,
        cueTargetId: first.id,
        highlightAxisKnob: false,
      };
    }

    if (!this.axisChallenge.isAligned) {
      return {
        step: 3,
        totalSteps: 3,
        text: 'Step 3/3 · Press Z (or drag top rim knob) to align the axis to 0°',
        cueTargetId: null,
        highlightAxisKnob: true,
      };
    }

    return {
      step: 3,
      totalSteps: 3,
      text: 'Hold calm symmetry to complete Level 1…',
      cueTargetId: null,
      highlightAxisKnob: false,
    };
  }

  getCurrentLevel() {
    return PUZZLE_LEVELS[this.levelIndex];
  }

  getLevelCount() {
    return PUZZLE_LEVELS.length;
  }

  loadLevel(index) {
    this.levelIndex = clamp(index, 0, PUZZLE_LEVELS.length - 1);
    const level = PUZZLE_LEVELS[this.levelIndex];
    this.levelSolved = false;
    this.celebrationTimer = 0;
    this.levelRunScoreStart = this.score;
    this.lastCompletionSummary = null;

    const targetAngleRad = ((level.targetAxisAngleDeg ?? 0) * Math.PI) / 180;
    this.axisChallenge = {
      targetAngleRad,
      initialOffsetDeg: level.initialAxisOffsetDeg ?? 0,
      isAligned: false,
      awarded: false,
      errorDeg: level.initialAxisOffsetDeg ?? 0,
      absErrorDeg: Math.abs(level.initialAxisOffsetDeg ?? 0),
      accuracy: 0,
      direction: (level.initialAxisOffsetDeg ?? 0) > 0 ? -1 : 1,
      flash: 0,
    };

    this.targets = level.targets.map((def) => ({
      ...def,
      lockProgress: 0,
      locked: false,
      awarded: false,
      flash: 0,
      rewardPoints: 0,
      evaluation: evaluateTargetRatio(null, def.targetP),
    }));
  }

  /**
   * Advance puzzle state against monochord strings and optional symmetry axis state.
   * @param {import('../physics/physics.js').MonochordStringState[]} strings
   * @param {number} dtSeconds
   * @param {{ axisAngle: number, symmetryOrder: number } | null} [axisState]
   * @param {{ elapsedSeconds?: number, hazardHits?: number } | null} [runContext]
   * @returns {{
   *   lockedTargets: Array<{ target: object, points: number, isPerfect: boolean }>,
   *   axisJustAligned: boolean,
   *   levelJustSolved: boolean,
   *   levelBonus: number,
   *   completionSummary: typeof this.lastCompletionSummary,
   * }}
   */
  update(strings, dtSeconds, axisState = null, runContext = null) {
    const dt = Math.max(0, dtSeconds);
    const lockedTargets = [];
    let axisJustAligned = false;
    let levelJustSolved = false;
    let levelBonus = 0;
    let completionSummary = null;

    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    }
    if (this.lastRewardTimer > 0) {
      this.lastRewardTimer = Math.max(0, this.lastRewardTimer - dt);
    }

    this.axisChallenge.flash = this.axisChallenge.flash > 0.005
      ? this.axisChallenge.flash * Math.exp(-2.8 * dt)
      : 0;

    // Evaluate adjustable symmetry axis alignment if provided
    if (axisState) {
      const axisEval = evaluateAxisAlignment(
        axisState.axisAngle,
        this.axisChallenge.targetAngleRad,
        axisState.symmetryOrder
      );
      this.axisChallenge.isAligned = axisEval.isAligned;
      this.axisChallenge.errorDeg = axisEval.errorDeg;
      this.axisChallenge.absErrorDeg = axisEval.absErrorDeg;
      this.axisChallenge.accuracy = axisEval.accuracy;
      this.axisChallenge.direction = axisEval.direction;

      if (!this.levelSolved && axisEval.isAligned && !this.axisChallenge.awarded) {
        this.axisChallenge.awarded = true;
        this.axisChallenge.flash = 1.0;
        this.score += PUZZLE_CONFIG.axisAlignBonus;
        this.lastRewardMessage = `Axis Aligned! +${PUZZLE_CONFIG.axisAlignBonus}`;
        this.lastRewardTimer = 1.9;
        axisJustAligned = true;
      }
    } else {
      this.axisChallenge.isAligned = true;
    }

    const levelTolerance = this.getLockTolerance();
    const levelHoldSeconds = this.getHoldSeconds();

    for (const target of this.targets) {
      target.flash = target.flash > 0.005 ? target.flash * Math.exp(-2.6 * dt) : 0;

      const str = strings.find((s) => s.id === target.stringId);
      const evalResult = evaluateTargetRatio(
        str ? str.divisionPoint : null,
        target.targetP,
        levelTolerance
      );
      target.evaluation = evalResult;

      if (this.levelSolved) continue;

      if (evalResult.isAligned) {
        if (!target.locked) {
          target.lockProgress = clamp(
            target.lockProgress + dt / levelHoldSeconds,
            0,
            1
          );
          if (target.lockProgress >= 1) {
            target.locked = true;
            target.flash = 1.0;

            if (!target.awarded) {
              target.awarded = true;
              const pts = calculateTargetReward(evalResult.accuracy, evalResult.isPerfect);
              target.rewardPoints = pts;
              this.score += pts;
              this.lastRewardMessage = evalResult.isPerfect
                ? `Perfect ${target.segRatio}! +${pts}`
                : `Locked ${target.segRatio}! +${pts}`;
              this.lastRewardTimer = 2.0;
              lockedTargets.push({ target, points: pts, isPerfect: evalResult.isPerfect });
            }
          }
        }
      } else {
        target.locked = false;
        target.lockProgress = Math.max(
          0,
          target.lockProgress - dt * PUZZLE_CONFIG.holdDecayRate
        );
      }
    }

    const allTargetsLocked = this.targets.length > 0 && this.targets.every((t) => t.locked);
    if (!this.levelSolved && allTargetsLocked && this.axisChallenge.isAligned) {
      this.levelSolved = true;
      this.completedCount += 1;
      levelJustSolved = true;

      const accuracy = this.getAverageAccuracy();
      const parTimeSeconds = this.getParTimeSeconds();
      const timeLimitSeconds = this.getTimeLimitSeconds();
      const hasRunContext = runContext !== null && runContext !== undefined;
      const elapsedSeconds = hasRunContext && Number.isFinite(runContext.elapsedSeconds) && runContext.elapsedSeconds >= 0
        ? runContext.elapsedSeconds
        : null;
      const hazardHits = hasRunContext && Number.isFinite(runContext.hazardHits)
        ? Math.max(0, Math.floor(runContext.hazardHits))
        : 0;

      const breakdown = calculateCompletionBonus({
        accuracy,
        elapsedSeconds,
        parTimeSeconds,
        timeLimitSeconds,
        levelIndex: this.levelIndex,
      });

      const appliedAccuracyBonus = hasRunContext ? breakdown.accuracyBonus : 0;
      const appliedTimeBonus = hasRunContext ? breakdown.timeBonus : 0;
      levelBonus = breakdown.clearBonus + appliedAccuracyBonus + appliedTimeBonus;
      this.score += levelBonus;
      this.celebrationTimer = 2.2;

      const stars = calculateStarRating({
        accuracy,
        elapsedSeconds,
        parTimeSeconds,
        hazardHits,
      });

      // Mark completed, record best score/stars/time/accuracy, and unlock the next level
      this.levelCompleted[this.levelIndex] = true;
      const runPoints = Math.max(0, this.score - this.levelRunScoreStart);
      const isNewBestScore = runPoints > this.bestScores[this.levelIndex];
      if (isNewBestScore) {
        this.bestScores[this.levelIndex] = runPoints;
      }
      const isNewBestStars = stars > this.bestStars[this.levelIndex];
      if (isNewBestStars) {
        this.bestStars[this.levelIndex] = stars;
      }
      if (elapsedSeconds !== null) {
        const roundedTime = Math.round(elapsedSeconds * 10) / 10;
        const prevBestTime = this.bestTimes[this.levelIndex];
        if (prevBestTime === null || roundedTime < prevBestTime) {
          this.bestTimes[this.levelIndex] = roundedTime;
        }
      }
      if (accuracy > this.bestAccuracies[this.levelIndex]) {
        this.bestAccuracies[this.levelIndex] = accuracy;
      }
      if (this.levelIndex + 1 < PUZZLE_LEVELS.length && this.highestUnlockedIndex < this.levelIndex + 1) {
        this.highestUnlockedIndex = this.levelIndex + 1;
      }
      this.saveProgress();

      completionSummary = {
        levelIndex: this.levelIndex,
        accuracy,
        accuracyPct: Math.round(accuracy * 100),
        elapsedSeconds,
        parTimeSeconds,
        stars,
        clearBonus: breakdown.clearBonus,
        accuracyBonus: appliedAccuracyBonus,
        timeBonus: appliedTimeBonus,
        totalBonus: levelBonus,
        runScore: runPoints,
        isNewBestScore,
        isNewBestStars,
      };
      this.lastCompletionSummary = completionSummary;

      if (this.levelIndex >= PUZZLE_LEVELS.length - 1) {
        this.allComplete = true;
        this.lastRewardMessage = `Grand Harmony! ${'★'.repeat(stars)} +${levelBonus}`;
      } else {
        this.lastRewardMessage = `Solved! ${'★'.repeat(stars)} +${levelBonus}`;
      }
      this.lastRewardTimer = 3.2;
    }

    return { lockedTargets, axisJustAligned, levelJustSolved, levelBonus, completionSummary };
  }

  /**
   * Move to the next puzzle level (wraps around if restarting after completion).
   * @returns {boolean} True if advanced to a new level
   */
  nextLevel() {
    if (this.levelIndex < PUZZLE_LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1);
      return true;
    }
    return false;
  }

  /**
   * Reset current level progress cleanly without wiping total score.
   */
  resetCurrentLevel() {
    this.loadLevel(this.levelIndex);
  }

  /**
   * Full campaign reset.
   */
  restartAll() {
    this.score = 0;
    this.completedCount = 0;
    this.allComplete = false;
    this.lastRewardMessage = '';
    this.lastRewardTimer = 0;
    this.loadLevel(0);
  }

  getLockedCount() {
    let count = 0;
    for (const t of this.targets) {
      if (t.locked) count += 1;
    }
    return count;
  }

  /**
   * Average accuracy (0..1) across targets currently aligned or locked.
   * @returns {number}
   */
  getAverageAccuracy() {
    let sum = 0;
    let count = 0;
    for (const t of this.targets) {
      if (t.locked) {
        sum += Math.max(t.evaluation.accuracy, 0.85);
        count += 1;
      } else if (t.evaluation.hasDivider) {
        sum += t.evaluation.proximity * 0.6;
        count += 1;
      }
    }
    return count > 0 ? sum / count : 0;
  }
}


  return { PUZZLE_CONFIG, PUZZLE_LEVELS, CAMPAIGN_TIME_LIMIT_SECONDS, evaluateLevelOutcome, evaluateTargetRatio, calculateTargetReward, calculateCompletionBonus, calculateStarRating, PuzzleEngine };
  });

  __define('js/input/input.js', function (__require) {
/**
 * Unified keyboard and mouse input manager.
 * Tracks held keys, pointer coordinates (pixel, normalized, polar), mouse buttons,
 * wheel deltas, and emits clean callbacks for scene interactions.
 */
const { KEY_BINDINGS } = __require('js/config.js');
const { canvasToNormalized, cartesianToPolar } = __require('js/physics/physics.js');
/**
 * @typedef {Object} PointerState
 * @property {number} x
 * @property {number} y
 * @property {number} xRatio            Rose-window normalized X (radius = 1)
 * @property {number} yRatio            Rose-window normalized Y (radius = 1)
 * @property {number} prevXRatio
 * @property {number} prevYRatio
 * @property {boolean} inside
 * @property {number} normalizedX       Range -1..1 relative to canvas center
 * @property {number} normalizedY       Range -1..1 relative to canvas center
 * @property {number} radiusNormalized
 * @property {number} angleDegrees
 * @property {boolean} primaryDown
 * @property {boolean} secondaryDown
 * @property {number} buttonsMask
 * @property {number} wheelDeltaY
 */

/**
 * @typedef {Object} InputSnapshot
 * @property {PointerState} pointer
 * @property {string[]} activeKeys
 */
class InputManager {
  /**
   * @param {HTMLCanvasElement} target
   * @param {{
   *   onAction?: (action: string) => void,
   *   onPointerDown?: (pointer: PointerState) => void,
   *   onPointerMove?: (pointer: PointerState) => void,
   *   onPointerUp?: (pointer: PointerState) => void,
   *   onWheel?: (deltaY: number, pointer: PointerState) => void,
   *   getBounds?: () => import('../physics/physics.js').RoseBounds,
   * }} [options]
   */
  constructor(target, options = {}) {
    this.target = target;
    this.onAction = options.onAction ?? (() => {});
    this.onPointerDownCallback = options.onPointerDown ?? (() => {});
    this.onPointerMoveCallback = options.onPointerMove ?? (() => {});
    this.onPointerUpCallback = options.onPointerUp ?? (() => {});
    this.onWheelCallback = options.onWheel ?? (() => {});
    this.getBounds = options.getBounds ?? (() => ({
      width: target.clientWidth || 1,
      height: target.clientHeight || 1,
      centerX: (target.clientWidth || 1) * 0.5,
      centerY: (target.clientHeight || 1) * 0.5,
      radius: Math.min(target.clientWidth || 1, target.clientHeight || 1) * 0.425,
    }));

    /** @type {Set<string>} */
    this.keysDown = new Set();
    /** @type {number | null} */
    this.activePointerId = null;

    /** @type {PointerState} */
    this.pointer = {
      x: 0,
      y: 0,
      xRatio: 0,
      yRatio: 0,
      prevXRatio: 0,
      prevYRatio: 0,
      inside: false,
      normalizedX: 0,
      normalizedY: 0,
      radiusNormalized: 0,
      angleDegrees: 0,
      primaryDown: false,
      secondaryDown: false,
      buttonsMask: 0,
      wheelDeltaY: 0,
      pointerType: 'mouse',
    };

    // Bind listeners once for clean add/remove symmetry
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerUp = this.onPointerUp.bind(this);
    this.handlePointerCancel = this.onPointerCancel.bind(this);
    this.handlePointerLeave = this.onPointerLeave.bind(this);
    this.handleContextMenu = this.onContextMenu.bind(this);
    this.handleWheel = this.onWheel.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleBlur = this.onWindowBlur.bind(this);

    this.attach();
  }

  attach() {
    this.target.addEventListener('pointermove', this.handlePointerMove, { passive: false });
    this.target.addEventListener('pointerdown', this.handlePointerDown, { passive: false });
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    this.target.addEventListener('pointerleave', this.handlePointerLeave);
    this.target.addEventListener('contextmenu', this.handleContextMenu);
    this.target.addEventListener('wheel', this.handleWheel, { passive: true });

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  /**
   * Update pointer coordinates relative to the canvas element and rose window center.
   * @param {PointerEvent} event
   */
  updatePointerPosition(event) {
    const rect = this.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const bounds = this.getBounds();
    const norm = canvasToNormalized(x, y, bounds);
    const polar = cartesianToPolar(x, y, bounds);

    this.pointer.prevXRatio = this.pointer.xRatio;
    this.pointer.prevYRatio = this.pointer.yRatio;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.xRatio = norm.xRatio;
    this.pointer.yRatio = norm.yRatio;
    this.pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    this.pointer.normalizedX = rect.width > 0 ? (x / rect.width) * 2 - 1 : 0;
    this.pointer.normalizedY = rect.height > 0 ? (y / rect.height) * 2 - 1 : 0;
    this.pointer.radiusNormalized = polar.radiusNormalized;
    this.pointer.angleDegrees = polar.angleDegrees;
  }

  /** @param {PointerEvent} event */
  onPointerMove(event) {
    // Ignore secondary touches while dragging with an active touch pointer
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;
    if (event.pointerType === 'touch') {
      event.preventDefault?.();
    }
    this.pointer.pointerType = event.pointerType || 'mouse';
    this.updatePointerPosition(event);
    this.pointer.buttonsMask = event.buttons;
    this.onPointerMoveCallback(this.pointer);
  }

  /** @param {PointerEvent} event */
  onPointerDown(event) {
    // Only track one active drag pointer at a time for rock-solid multi-touch safety
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;
    if (event.pointerType === 'touch') {
      event.preventDefault?.();
    }
    this.target.focus?.({ preventScroll: true });
    this.activePointerId = event.pointerId ?? null;
    if (this.activePointerId !== null) {
      try {
        this.target.setPointerCapture?.(this.activePointerId);
      } catch {
        // Ignore if capture is unsupported or unavailable
      }
    }
    this.pointer.pointerType = event.pointerType || 'mouse';
    this.updatePointerPosition(event);
    this.pointer.prevXRatio = this.pointer.xRatio;
    this.pointer.prevYRatio = this.pointer.yRatio;
    this.pointer.buttonsMask = event.buttons;
    this.pointer.primaryDown =
      event.pointerType === 'touch' || (event.buttons & 1) === 1 || event.button === 0;
    this.pointer.secondaryDown = (event.buttons & 2) === 2 || event.button === 2;
    this.onPointerDownCallback(this.pointer);
  }

  /** @param {PointerEvent} event */
  onPointerUp(event) {
    if (this.activePointerId !== null && event.pointerId !== undefined && event.pointerId !== this.activePointerId) {
      return;
    }
    if (this.activePointerId !== null) {
      try {
        this.target.releasePointerCapture?.(this.activePointerId);
      } catch {
        // Ignore release errors when pointer wasn't captured
      }
      this.activePointerId = null;
    }
    this.pointer.buttonsMask = event.buttons;
    this.pointer.primaryDown = (event.buttons & 1) === 1;
    this.pointer.secondaryDown = (event.buttons & 2) === 2;
    if (this.pointer.pointerType === 'touch') {
      this.pointer.inside = false;
    }
    this.onPointerUpCallback(this.pointer);
  }

  /** @param {PointerEvent} event */
  onPointerCancel(event) {
    if (this.activePointerId !== null && event.pointerId !== undefined && event.pointerId !== this.activePointerId) {
      return;
    }
    this.activePointerId = null;
    this.pointer.primaryDown = false;
    this.pointer.secondaryDown = false;
    this.pointer.buttonsMask = 0;
    this.pointer.inside = false;
    this.onPointerUpCallback(this.pointer);
  }

  /** @param {MouseEvent} event */
  onContextMenu(event) {
    event.preventDefault?.();
  }

  onPointerLeave() {
    this.pointer.inside = false;
    this.onPointerMoveCallback(this.pointer);
  }

  /** @param {WheelEvent} event */
  onWheel(event) {
    this.pointer.wheelDeltaY = event.deltaY;
    this.onWheelCallback(event.deltaY, this.pointer, Boolean(event.shiftKey));
  }

  /** @param {KeyboardEvent} event */
  onKeyDown(event) {
    const tag = event.target instanceof HTMLElement ? event.target.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    this.keysDown.add(event.code);

    if (
      event.code === 'Space' ||
      event.code === 'Tab' ||
      event.code.startsWith('Arrow')
    ) {
      event.preventDefault();
    }

    if (event.repeat) return;

    for (const [action, codes] of Object.entries(KEY_BINDINGS)) {
      if (codes.includes(event.code)) {
        this.onAction(action);
      }
    }
  }

  /** @param {KeyboardEvent} event */
  onKeyUp(event) {
    this.keysDown.delete(event.code);
  }

  onWindowBlur() {
    this.keysDown.clear();
    this.activePointerId = null;
    this.pointer.primaryDown = false;
    this.pointer.secondaryDown = false;
    this.pointer.buttonsMask = 0;
    this.onPointerUpCallback(this.pointer);
  }

  /**
   * Read the directional input vector from Arrow keys and WASD.
   * @returns {{ x: number, y: number }}
   */
  getMoveVector() {
    let x = 0;
    let y = 0;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('KeyA')) x -= 1;
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('KeyD')) x += 1;
    if (this.keysDown.has('ArrowUp') || this.keysDown.has('KeyW')) y -= 1;
    if (this.keysDown.has('ArrowDown') || this.keysDown.has('KeyS')) y += 1;
    return { x, y };
  }

  /**
   * Read rotational input for adjustable symmetry axes:
   * Z / [ rotates CCW (-1), X / ] rotates CW (+1).
   * @returns {number}
   */
  getAxisRotateInput() {
    let dir = 0;
    if (this.keysDown.has('KeyZ') || this.keysDown.has('BracketLeft')) dir -= 1;
    if (this.keysDown.has('KeyX') || this.keysDown.has('BracketRight')) dir += 1;
    return dir;
  }

  /**
   * Clear per-frame transient deltas (e.g. scroll wheel).
   */
  endFrame() {
    this.pointer.wheelDeltaY = 0;
  }

  /**
   * Reset pointer highlight & transient state back to neutral center.
   */
  resetPointer() {
    this.activePointerId = null;
    this.pointer.inside = false;
    this.pointer.xRatio = 0;
    this.pointer.yRatio = 0;
    this.pointer.prevXRatio = 0;
    this.pointer.prevYRatio = 0;
    this.pointer.normalizedX = 0;
    this.pointer.normalizedY = 0;
    this.pointer.radiusNormalized = 0;
    this.pointer.angleDegrees = 0;
    this.pointer.wheelDeltaY = 0;
  }

  /**
   * Check whether a key code is currently held down.
   * @param {string} code
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  /**
   * Build an immutable readout snapshot suitable for UI/debug rendering.
   * @returns {InputSnapshot}
   */
  getSnapshot() {
    return {
      pointer: { ...this.pointer },
      activeKeys: Array.from(this.keysDown),
    };
  }

  destroy() {
    this.target.removeEventListener('pointermove', this.handlePointerMove);
    this.target.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    this.target.removeEventListener('pointerleave', this.handlePointerLeave);
    this.target.removeEventListener('contextmenu', this.handleContextMenu);
    this.target.removeEventListener('wheel', this.handleWheel);

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }
}


  return { InputManager };
  });

  __define('js/render/roseWindow.js', function (__require) {
/**
 * Procedural stained glass rose window renderer.
 * Bakes the intricate static window geometry to an offscreen canvas on resize
 * so every animation frame remains lightweight and crisp on high-DPI displays.
 */
const { ROSE_GEOMETRY, THEME } = __require('js/config.js');
const TWO_PI = Math.PI * 2;
const AMBIENT_PARTICLE_COUNT = 26;

/**
 * Generate a deterministic fixed pool of subtle drifting stained-glass dust motes.
 * Zero allocations during animation frames.
 */
function createAmbientParticles() {
  let state = 13379;
  const rand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
  const palette = ['#ffe7a8', '#8adcf8', '#c8a8ff', '#ffd0d8', '#98f5d2'];
  const list = [];
  for (let i = 0; i < AMBIENT_PARTICLE_COUNT; i += 1) {
    list.push({
      baseAngle: rand() * TWO_PI,
      radiusNorm: 0.14 + rand() * 0.92,
      sizePx: 0.9 + rand() * 1.9,
      driftSpeed: 0.028 + rand() * 0.055,
      bobAmp: 0.015 + rand() * 0.032,
      bobSpeed: 0.45 + rand() * 0.85,
      twinkleSpeed: 0.7 + rand() * 1.4,
      phase: rand() * TWO_PI,
      baseAlpha: 0.16 + rand() * 0.24,
      color: palette[i % palette.length],
    });
  }
  return list;
}
class RoseWindowRenderer {
  /**
   * @param {import('../assets/assets.js').AssetManager} assets
   */
  constructor(assets) {
    this.assets = assets;
    /** @type {HTMLCanvasElement | null} */
    this.cacheCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    this.cacheWidth = 0;
    this.cacheHeight = 0;
    this.cacheDpr = 1;
    /** @type {'calm' | 'simple' | 'ornate'} */
    this.layout = 'ornate';
    this.ambientParticles = createAmbientParticles();
  }

  /**
   * Set the rose window visual complexity preset ('calm', 'simple', or 'ornate').
   * @param {'calm' | 'simple' | 'ornate'} layout
   */
  setLayout(layout) {
    if (this.layout === layout) return;
    this.layout = layout;
    this.cacheWidth = 0; // Trigger clean rebake on next render
  }

  /**
   * Rebuild the cached rose window artwork when viewport size, DPR, or layout changes.
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} dpr
   * @param {'calm' | 'simple' | 'ornate'} [layout]
   */
  bake(bounds, dpr, layout = this.layout) {
    if (!this.cacheCanvas) return;

    this.layout = layout;
    this.cacheWidth = bounds.width;
    this.cacheHeight = bounds.height;
    this.cacheDpr = dpr;

    this.cacheCanvas.width = Math.max(1, Math.round(bounds.width * dpr));
    this.cacheCanvas.height = Math.max(1, Math.round(bounds.height * dpr));

    const ctx = this.cacheCanvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, bounds.width, bounds.height);

    this.drawBackdrop(ctx, bounds);
    this.drawStoneFrame(ctx, bounds);

    if (layout === 'calm') {
      // Minimal serene 6-petal stained glass layout for Level 1: Calm Symmetry
      this.drawSimpleBorderRing(ctx, bounds, 12);
      this.drawPetalRing(ctx, bounds, 6);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    } else if (layout === 'simple') {
      // Balanced intermediate layout for Level 2: Twin Resonance
      this.drawSimpleBorderRing(ctx, bounds, 18);
      this.drawPetalRing(ctx, bounds, 8);
      this.drawMedallionRing(ctx, bounds);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    } else {
      // Full intricate 12-petal Gothic cathedral rose window
      this.drawOuterBorderRing(ctx, bounds);
      this.drawPetalRing(ctx, bounds, ROSE_GEOMETRY.petals);
      this.drawMedallionRing(ctx, bounds);
      this.drawInnerRosette(ctx, bounds);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    }

    this.drawGlassTextureOverlay(ctx, bounds);
    this.drawLeadRimFinish(ctx, bounds);
  }

  /**
   * Simpler serene border ring with softer sapphire/teal/amber alternation.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} count
   */
  drawSimpleBorderRing(ctx, bounds, count) {
    const { centerX, centerY, radius } = bounds;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);
    const calmPalette = ['sapphire', 'teal', 'emerald'];

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const tone = THEME.glass[calmPalette[i % calmPalette.length]];

      const gx = centerX + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const gy = centerY + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      const grad = ctx.createRadialGradient(gx, gy, radius * 0.01, gx, gy, (rOuter - rInner) * 1.25);
      grad.addColorStop(0, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, a0, a1);
      ctx.arc(centerX, centerY, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Render the cached rose window plus the optional subtle ambient light shimmer.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {{
   *   timeSeconds: number,
   *   dpr: number,
   *   lightEnabled: boolean,
   *   reducedMotion: boolean,
   *   pointer: import('../input/input.js').PointerState,
   * }} frame
   */
  render(ctx, bounds, frame) {
    if (
      this.cacheCanvas &&
      (this.cacheWidth !== bounds.width ||
        this.cacheHeight !== bounds.height ||
        this.cacheDpr !== frame.dpr)
    ) {
      this.bake(bounds, frame.dpr);
    }

    if (this.cacheCanvas) {
      ctx.drawImage(this.cacheCanvas, 0, 0, bounds.width, bounds.height);
    }

    if (frame.lightEnabled) {
      this.drawAmbientLight(
        ctx,
        bounds,
        frame.timeSeconds,
        frame.reducedMotion,
        frame.pointer,
        frame.harmonicEnergy ?? 0
      );
    }
  }

  /**
   * Cathedral stone background with subtle vignette and warm backlight halo.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawBackdrop(ctx, bounds) {
    const { width, height, centerX, centerY, radius } = bounds;

    // Base dark cathedral wall gradient
    const bgGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.2,
      centerX,
      centerY,
      Math.max(width, height) * 0.78
    );
    bgGrad.addColorStop(0, '#181a2c');
    bgGrad.addColorStop(0.5, '#0d0f1a');
    bgGrad.addColorStop(1, THEME.obsidian);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle stone grain pattern
    const stoneTex = this.assets.getTexture('stoneGrain');
    if (stoneTex) {
      const pattern = ctx.createPattern(stoneTex, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }

    // Soft architectural masonry lines radiating subtly around the window
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    const archR = radius * ROSE_GEOMETRY.outerStoneRatio * 1.12;
    ctx.beginPath();
    ctx.arc(centerX, centerY, archR, 0, TWO_PI);
    ctx.stroke();

    // Subtle outer pointed arch suggestion (purely atmospheric)
    const archTop = centerY - radius * 1.24;
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 1.18, height);
    ctx.lineTo(centerX - radius * 1.18, centerY);
    ctx.quadraticCurveTo(centerX - radius * 1.12, archTop + radius * 0.16, centerX, archTop);
    ctx.quadraticCurveTo(centerX + radius * 1.12, archTop + radius * 0.16, centerX + radius * 1.18, centerY);
    ctx.lineTo(centerX + radius * 1.18, height);
    ctx.stroke();
    ctx.restore();

    // Ambient colored glow cast behind the rose window onto the stone
    const halo = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.65,
      centerX,
      centerY,
      radius * 1.48
    );
    halo.addColorStop(0, 'rgba(94, 143, 255, 0.16)');
    halo.addColorStop(0.45, 'rgba(148, 86, 198, 0.08)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    // Subtle complementary sapphire/rose wall bounce pools framing the window
    const leftPool = ctx.createRadialGradient(
      centerX - radius * 0.85, centerY - radius * 0.25, 0,
      centerX - radius * 0.85, centerY - radius * 0.25, radius * 0.72
    );
    leftPool.addColorStop(0, 'rgba(64, 165, 232, 0.09)');
    leftPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftPool;
    ctx.fillRect(0, 0, width, height);

    const rightPool = ctx.createRadialGradient(
      centerX + radius * 0.85, centerY + radius * 0.25, 0,
      centerX + radius * 0.85, centerY + radius * 0.25, radius * 0.72
    );
    rightPool.addColorStop(0, 'rgba(232, 132, 94, 0.08)');
    rightPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rightPool;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Carved circular stone frame encircling the stained glass rose window.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawStoneFrame(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const stoneOuter = radius * ROSE_GEOMETRY.outerStoneRatio;
    const rimRadius = radius * ROSE_GEOMETRY.outerRimRatio;

    ctx.save();

    // Drop shadow behind outer masonry wheel
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = Math.max(12, radius * 0.09);
    const frameGrad = ctx.createLinearGradient(
      centerX - stoneOuter,
      centerY - stoneOuter,
      centerX + stoneOuter,
      centerY + stoneOuter
    );
    frameGrad.addColorStop(0, THEME.stoneHighlight);
    frameGrad.addColorStop(0.45, THEME.stoneMid);
    frameGrad.addColorStop(1, THEME.stoneOuter);

    ctx.fillStyle = frameGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, stoneOuter, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Decorative carved stone bosses around the frame
    const bossCount = ROSE_GEOMETRY.outerBorderSegments;
    const bossRingR = (stoneOuter + rimRadius) * 0.5;
    const bossR = Math.max(1.5, radius * 0.011);
    for (let i = 0; i < bossCount; i += 1) {
      const a = (i / bossCount) * TWO_PI - Math.PI / 2;
      const bx = centerX + Math.cos(a) * bossRingR;
      const by = centerY + Math.sin(a) * bossRingR;
      ctx.fillStyle = 'rgba(215, 200, 170, 0.14)';
      ctx.beginPath();
      ctx.arc(bx, by, bossR, 0, TWO_PI);
      ctx.fill();
    }

    // Recessed dark aperture behind all glass
    ctx.fillStyle = THEME.leadCame;
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius, 0, TWO_PI);
    ctx.fill();

    // Subtle warm cathedral light bevel kissing the inner carved stone lip
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius + Math.max(1.5, radius * 0.008), 0, TWO_PI);
    ctx.lineWidth = Math.max(1, radius * 0.0045);
    ctx.strokeStyle = 'rgba(242, 214, 152, 0.16)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Outer ring of 24 jewel-toned border glass facets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawOuterBorderRing(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.outerBorderSegments;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const colorName = THEME.petalOrder[i % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const gx = centerX + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const gy = centerY + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      const grad = ctx.createRadialGradient(gx, gy, radius * 0.005, gx, gy, (rOuter - rInner) * 1.15);
      grad.addColorStop(0, tone.core);
      grad.addColorStop(0.55, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, a0, a1);
      ctx.arc(centerX, centerY, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Tiny inner diamond jewel dot
      const dotR = Math.max(1.5, radius * 0.014);
      ctx.beginPath();
      ctx.arc(gx, gy, dotR, 0, TWO_PI);
      ctx.fillStyle = 'rgba(255, 245, 220, 0.24)';
      ctx.fill();
      ctx.lineWidth = Math.max(0.8, leadWidth * 0.6);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Primary ring of pointed Gothic trefoil petals (supports configurable calm/simple/ornate count).
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} [petalCount]
   */
  drawPetalRing(ctx, bounds, petalCount = ROSE_GEOMETRY.petals) {
    const { centerX, centerY, radius } = bounds;
    const count = petalCount;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.petalOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.petalInnerRatio;
    const leadWidth = Math.max(1.8, radius * 0.012);

    // Interstitial dark-blue & violet spandrel glass between petals
    const spandrelOuter = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    ctx.beginPath();
    ctx.arc(centerX, centerY, spandrelOuter, 0, TWO_PI);
    ctx.arc(centerX, centerY, rInner * 0.94, 0, TWO_PI, true);
    ctx.fillStyle = '#121830';
    ctx.fill();

    for (let i = 0; i < count; i += 1) {
      const aMid = i * step - Math.PI / 2;
      const colorName = THEME.petalOrder[i % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];
      const altColorName = THEME.petalOrder[(i + 2) % THEME.petalOrder.length];
      const altTone = THEME.glass[altColorName];

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(aMid);

      const halfAngleBase = Math.min(0.28, step * 0.42);
      const halfAngleBelly = Math.min(0.30, step * 0.45);
      const halfWidthBase = Math.sin(halfAngleBase) * rInner * 0.92;
      const halfWidthBelly = Math.sin(halfAngleBelly) * rOuter * 0.84;
      const yMid = (rInner + rOuter) * 0.52;

      // Pointed Gothic lancet petal silhouette
      const buildPetalPath = () => {
        ctx.beginPath();
        ctx.moveTo(0, rOuter);
        ctx.bezierCurveTo(
          halfWidthBelly,
          rOuter * 0.93,
          halfWidthBelly * 1.04,
          yMid * 0.98,
          halfWidthBase,
          rInner
        );
        ctx.quadraticCurveTo(0, rInner * 0.92, -halfWidthBase, rInner);
        ctx.bezierCurveTo(
          -halfWidthBelly * 1.04,
          yMid * 0.98,
          -halfWidthBelly,
          rOuter * 0.93,
          0,
          rOuter
        );
        ctx.closePath();
      };

      const petalGrad = ctx.createRadialGradient(
        0,
        yMid * 1.03,
        radius * 0.01,
        0,
        yMid,
        (rOuter - rInner) * 0.92
      );
      petalGrad.addColorStop(0, tone.core);
      petalGrad.addColorStop(0.45, tone.mid);
      petalGrad.addColorStop(1, tone.deep);

      buildPetalPath();
      ctx.fillStyle = petalGrad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Inner jewel trefoil foil inside each petal
      const crownY = rOuter * 0.86;
      const foilR = Math.max(3, radius * 0.044);
      const foilGrad = ctx.createRadialGradient(0, crownY, foilR * 0.1, 0, crownY, foilR);
      foilGrad.addColorStop(0, '#fff3cf');
      foilGrad.addColorStop(0.45, altTone.core);
      foilGrad.addColorStop(1, altTone.deep);

      ctx.beginPath();
      ctx.arc(0, crownY, foilR, 0, TWO_PI);
      ctx.fillStyle = foilGrad;
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, leadWidth * 0.72);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Center vertical mullion rib splitting each petal symmetrically
      ctx.beginPath();
      ctx.moveTo(0, rInner * 0.95);
      ctx.lineTo(0, crownY - foilR);
      ctx.lineWidth = Math.max(1.1, leadWidth * 0.55);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Two symmetrical upper cusp arcs
      ctx.beginPath();
      ctx.moveTo(0, crownY - foilR);
      ctx.quadraticCurveTo(halfWidthBelly * 0.55, yMid * 0.96, halfWidthBase * 0.78, rInner * 1.05);
      ctx.moveTo(0, crownY - foilR);
      ctx.quadraticCurveTo(-halfWidthBelly * 0.55, yMid * 0.96, -halfWidthBase * 0.78, rInner * 1.05);
      ctx.stroke();

      // Subtle inner specular highlight along top edge of petal
      ctx.beginPath();
      ctx.moveTo(-halfWidthBelly * 0.25, rOuter * 0.95);
      ctx.quadraticCurveTo(0, rOuter * 0.985, halfWidthBelly * 0.25, rOuter * 0.95);
      ctx.lineWidth = Math.max(0.8, radius * 0.003);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.42)';
      ctx.stroke();

      // Delicate side bevel sheen catching cathedral backlighting
      ctx.beginPath();
      ctx.moveTo(halfWidthBelly * 0.88, rOuter * 0.89);
      ctx.quadraticCurveTo(halfWidthBelly * 0.92, yMid * 0.98, halfWidthBase * 0.86, rInner * 1.06);
      ctx.lineWidth = Math.max(0.7, radius * 0.0024);
      ctx.strokeStyle = 'rgba(255, 245, 214, 0.18)';
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Intermediate ring of 12 circular medallions.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawMedallionRing(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.petals;
    const step = TWO_PI / count;
    const ringR = radius * ROSE_GEOMETRY.medallionRingRatio;
    const medR = radius * ROSE_GEOMETRY.medallionRadiusRatio;
    const leadWidth = Math.max(1.5, radius * 0.0095);

    // Backing ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringR + medR * 1.15, 0, TWO_PI);
    ctx.arc(centerX, centerY, ringR - medR * 1.15, 0, TWO_PI, true);
    ctx.fillStyle = '#0e1120';
    ctx.fill();

    for (let i = 0; i < count; i += 1) {
      // Offset by half-step so medallions sit visually between the outer petals
      const a = (i + 0.5) * step - Math.PI / 2;
      const mx = centerX + Math.cos(a) * ringR;
      const my = centerY + Math.sin(a) * ringR;
      const colorName = THEME.petalOrder[(i + 3) % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const grad = ctx.createRadialGradient(mx, my, medR * 0.1, mx, my, medR);
      grad.addColorStop(0, '#fff4d6');
      grad.addColorStop(0.32, tone.core);
      grad.addColorStop(0.75, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(mx, my, medR, 0, TWO_PI);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Tiny inner star/crosshair came inside each medallion
      ctx.beginPath();
      ctx.arc(mx, my, medR * 0.42, 0, TWO_PI);
      ctx.lineWidth = Math.max(0.9, leadWidth * 0.55);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Inner kaleidoscopic rosette of 12 radiating diamond/kite panes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawInnerRosette(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.petals;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.innerRosetteOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.innerRosetteInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const colorName = THEME.petalOrder[(i + 1) % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const pInner = { x: centerX + Math.cos(aMid) * rInner, y: centerY + Math.sin(aMid) * rInner };
      const pLeft = { x: centerX + Math.cos(a0) * ((rInner + rOuter) * 0.54), y: centerY + Math.sin(a0) * ((rInner + rOuter) * 0.54) };
      const pOuter = { x: centerX + Math.cos(aMid) * rOuter, y: centerY + Math.sin(aMid) * rOuter };
      const pRight = { x: centerX + Math.cos(a1) * ((rInner + rOuter) * 0.54), y: centerY + Math.sin(a1) * ((rInner + rOuter) * 0.54) };

      const grad = ctx.createLinearGradient(pInner.x, pInner.y, pOuter.x, pOuter.y);
      grad.addColorStop(0, tone.core);
      grad.addColorStop(0.55, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.moveTo(pInner.x, pInner.y);
      ctx.lineTo(pLeft.x, pLeft.y);
      ctx.lineTo(pOuter.x, pOuter.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Secondary amber/teal triangular wedges filling both outer corners symmetrically
      const gapTone = i % 2 === 0 ? THEME.glass.amber : THEME.glass.teal;
      const corners = [
        { side: pLeft, angle: a0 },
        { side: pRight, angle: a1 },
      ];
      for (const { side, angle } of corners) {
        const cornerX = centerX + Math.cos(angle) * rOuter;
        const cornerY = centerY + Math.sin(angle) * rOuter;
        const gapGrad = ctx.createRadialGradient(
          centerX + Math.cos(angle) * (rOuter * 0.85),
          centerY + Math.sin(angle) * (rOuter * 0.85),
          1,
          centerX + Math.cos(angle) * (rOuter * 0.85),
          centerY + Math.sin(angle) * (rOuter * 0.85),
          radius * 0.08
        );
        gapGrad.addColorStop(0, gapTone.core);
        gapGrad.addColorStop(1, gapTone.deep);

        ctx.beginPath();
        ctx.moveTo(side.x, side.y);
        ctx.lineTo(pOuter.x, pOuter.y);
        ctx.lineTo(cornerX, cornerY);
        ctx.closePath();
        ctx.fillStyle = gapGrad;
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  /**
   * Subtle decorative hairline brass arcs evoking the "Monochord" motif.
   * Purely visual framing — no interactive/gameplay strings yet.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawDecorativeMonochordGuides(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;

    ctx.save();
    ctx.strokeStyle = THEME.brassHairline;
    ctx.lineWidth = Math.max(0.75, radius * 0.0028);

    const ringRatios = [
      ROSE_GEOMETRY.outerBorderInnerRatio,
      ROSE_GEOMETRY.petalInnerRatio,
      ROSE_GEOMETRY.innerRosetteOuterRatio,
    ];

    for (const ratio of ringRatios) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * ratio, 0, TWO_PI);
      ctx.stroke();
    }

    // Horizontal decorative hairline reference across outer stone edge ticks
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TWO_PI;
      const r0 = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
      const r1 = radius * ROSE_GEOMETRY.outerRimRatio;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(a) * r0, centerY + Math.sin(a) * r0);
      ctx.lineTo(centerX + Math.cos(a) * r1, centerY + Math.sin(a) * r1);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Radiant central amber-gold oculus medallion.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawCentralOculus(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const outerR = radius * ROSE_GEOMETRY.oculusOuterRatio;
    const innerR = radius * ROSE_GEOMETRY.oculusInnerRatio;
    const leadWidth = Math.max(1.8, radius * 0.011);

    // Outer deep ruby collar
    const collarGrad = ctx.createRadialGradient(centerX, centerY, innerR, centerX, centerY, outerR);
    collarGrad.addColorStop(0, THEME.glass.ruby.core);
    collarGrad.addColorStop(0.65, THEME.glass.ruby.mid);
    collarGrad.addColorStop(1, THEME.glass.ruby.deep);

    ctx.beginPath();
    ctx.arc(centerX, centerY, outerR, 0, TWO_PI);
    ctx.fillStyle = collarGrad;
    ctx.fill();
    ctx.lineWidth = leadWidth;
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    // Inner luminous amber sun core
    const coreGrad = ctx.createRadialGradient(
      centerX - innerR * 0.18,
      centerY - innerR * 0.2,
      innerR * 0.06,
      centerX,
      centerY,
      innerR
    );
    coreGrad.addColorStop(0, '#fff9e6');
    coreGrad.addColorStop(0.35, THEME.glass.amber.core);
    coreGrad.addColorStop(0.75, THEME.glass.amber.mid);
    coreGrad.addColorStop(1, THEME.glass.amber.deep);

    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR, 0, TWO_PI);
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.lineWidth = leadWidth * 0.9;
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    // Delicate 6-point compass motif inside the oculus
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.56)';
    ctx.lineWidth = Math.max(0.8, radius * 0.003);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TWO_PI;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(a) * (innerR * 0.22), centerY + Math.sin(a) * (innerR * 0.22));
      ctx.lineTo(centerX + Math.cos(a) * (innerR * 0.88), centerY + Math.sin(a) * (innerR * 0.88));
      ctx.stroke();
    }
    // Inner golden filigree ring & upper specular glass crescent
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR * 0.54, 0, TWO_PI);
    ctx.strokeStyle = 'rgba(255, 236, 178, 0.42)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR * 0.78, Math.PI * 1.12, Math.PI * 1.72);
    ctx.lineWidth = Math.max(1.1, radius * 0.0046);
    ctx.strokeStyle = 'rgba(255, 252, 238, 0.45)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Apply subtle mottled cathedral glass texture + recessed inner shadow bevel
   * strictly clipped to the rose circle.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawGlassTextureOverlay(ctx, bounds) {
    const glassTex = this.assets.getTexture('glassGrain');
    const clipR = bounds.radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(bounds.centerX, bounds.centerY, clipR, 0, TWO_PI);
    ctx.clip();

    if (glassTex) {
      const pattern = ctx.createPattern(glassTex, 'repeat');
      if (pattern) {
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = pattern;
        ctx.fillRect(
          bounds.centerX - bounds.radius,
          bounds.centerY - bounds.radius,
          bounds.radius * 2,
          bounds.radius * 2
        );
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    }

    // Recessed perimeter vignette lending rich domed glass depth across all layouts
    const depthVignette = ctx.createRadialGradient(
      bounds.centerX,
      bounds.centerY,
      clipR * 0.58,
      bounds.centerX,
      bounds.centerY,
      clipR
    );
    depthVignette.addColorStop(0, 'rgba(255, 248, 224, 0.04)');
    depthVignette.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
    depthVignette.addColorStop(1, 'rgba(6, 8, 16, 0.34)');
    ctx.fillStyle = depthVignette;
    ctx.fillRect(
      bounds.centerX - bounds.radius,
      bounds.centerY - bounds.radius,
      bounds.radius * 2,
      bounds.radius * 2
    );

    ctx.restore();
  }

  /**
   * Final dark lead perimeter ring & metallic bevel to anchor the window in the stone frame.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawLeadRimFinish(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const rimRadius = radius * ROSE_GEOMETRY.outerRimRatio;
    const borderOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius, 0, TWO_PI);
    ctx.lineWidth = Math.max(2.5, radius * 0.015);
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, borderOuter, 0, TWO_PI);
    ctx.lineWidth = Math.max(1.2, radius * 0.006);
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.16)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Gentle additive light shimmer & pointer-following cathedral glow.
   * Respects `prefers-reduced-motion` by holding still unless pointer moves.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timeSeconds
   * @param {boolean} reducedMotion
   * @param {import('../input/input.js').PointerState} pointer
   */
  drawAmbientLight(ctx, bounds, timeSeconds, reducedMotion, pointer, harmonicEnergy = 0) {
    const { centerX, centerY, radius } = bounds;
    const glassRadius = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const energy = Math.min(1, Math.max(0, harmonicEnergy));

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, glassRadius, 0, TWO_PI);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';

    // Breathing cathedral sunlight across central oculus, blooming with harmonic energy
    const pulse = (reducedMotion ? 0.18 : 0.16 + Math.sin(timeSeconds * 0.75) * 0.05) + energy * 0.22;
    const centerGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * (0.62 + energy * 0.22));
    centerGlow.addColorStop(0, `rgba(255, 228, 162, ${pulse.toFixed(3)})`);
    centerGlow.addColorStop(0.5, `rgba(110, 165, 255, ${(pulse * 0.38).toFixed(3)})`);
    centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

    // Subtle dual-drifting stained glass caustic beams
    if (!reducedMotion) {
      const driftAngle = timeSeconds * 0.14;
      const beamX = centerX + Math.cos(driftAngle) * radius * 0.28;
      const beamY = centerY + Math.sin(driftAngle * 0.8) * radius * 0.24;
      const beamGrad = ctx.createRadialGradient(beamX, beamY, 0, beamX, beamY, radius * 0.65);
      beamGrad.addColorStop(0, `rgba(255, 240, 210, ${(0.09 + energy * 0.08).toFixed(3)})`);
      beamGrad.addColorStop(0.6, `rgba(130, 185, 255, ${(0.04 + energy * 0.05).toFixed(3)})`);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Counter-drifting cool sapphire caustic reflection
      const caustX = centerX - Math.cos(driftAngle * 1.1) * radius * 0.32;
      const caustY = centerY + Math.cos(driftAngle * 0.65) * radius * 0.26;
      const caustGrad = ctx.createRadialGradient(caustX, caustY, 0, caustX, caustY, radius * 0.48);
      caustGrad.addColorStop(0, `rgba(120, 224, 245, ${(0.06 + energy * 0.09).toFixed(3)})`);
      caustGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = caustGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Slowly rotating subtle stained-glass light shafts (god rays)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(timeSeconds * 0.032);
      const rayAlpha = 0.032 + energy * 0.042;
      ctx.fillStyle = `rgba(255, 242, 206, ${rayAlpha.toFixed(3)})`;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * TWO_PI;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.09) * glassRadius, Math.sin(a - 0.09) * glassRadius);
        ctx.lineTo(Math.cos(a + 0.09) * glassRadius, Math.sin(a + 0.09) * glassRadius);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft pointer-reactive glass illumination (purely atmospheric hover light)
    if (pointer.inside) {
      const pGlow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        radius * 0.36
      );
      const strength = pointer.primaryDown ? 0.26 : 0.16;
      pGlow.addColorStop(0, `rgba(255, 244, 210, ${strength})`);
      pGlow.addColorStop(0.45, `rgba(145, 195, 255, ${(strength * 0.42).toFixed(3)})`);
      pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGlow;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
    }

    ctx.restore();

    // Subtle drifting background stained-glass dust motes across the window
    this.drawAmbientParticles(ctx, bounds, timeSeconds, reducedMotion, energy);
  }

  /**
   * Render a fixed pool of gentle floating cathedral light/dust motes.
   * Calm & atmospheric, reacting softly to harmonic string energy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timeSeconds
   * @param {boolean} reducedMotion
   * @param {number} harmonicEnergy
   */
  drawAmbientParticles(ctx, bounds, timeSeconds, reducedMotion, harmonicEnergy = 0) {
    const { centerX, centerY, radius } = bounds;
    const t = reducedMotion ? 0 : timeSeconds;
    const energyBoost = Math.min(1, Math.max(0, harmonicEnergy)) * 0.24;

    ctx.save();
    for (const p of this.ambientParticles) {
      const angle = p.baseAngle + t * p.driftSpeed;
      const dist = radius * (p.radiusNorm + (reducedMotion ? 0 : Math.sin(t * p.bobSpeed + p.phase) * p.bobAmp));
      const x = centerX + Math.cos(angle) * dist;
      const y = centerY + Math.sin(angle) * dist;
      const twinkle = reducedMotion ? 0.65 : 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.phase);
      const alpha = Math.min(0.68, (p.baseAlpha + energyBoost) * twinkle);
      const r = p.sizePx * (1 + energyBoost * 0.6);

      // Soft halo around each mote
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.5, 0, TWO_PI);
      ctx.fill();

      // Crisp luminous core
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  destroy() {
    this.cacheCanvas = null;
  }
}


  return { RoseWindowRenderer };
  });

  __define('js/render/sceneRenderer.js', function (__require) {
/**
 * Foreground game scene renderer for Kaleido Monochord.
 * Draws geometric symmetry guides, realistic multi-harmonic vibrating monochord
 * strings (with divided segments, motion-blur envelopes, bridge nodes, harmonic
 * ratio ticks, and exact-ratio lock badges), movable stained-glass shards with
 * N-fold kaleidoscopic reflections, motion trails, and collision ripples.
 */
const { HARMONIC_DIVISIONS, INTERACTION_CONFIG, ROSE_GEOMETRY, THEME } = __require('js/config.js');
const { clamp, getChordHalfSpan, getShardSymmetryCopies, normalizedToCanvas, sampleSegmentDisplacement } = __require('js/physics/physics.js');
const TWO_PI = Math.PI * 2;
const SEGMENT_SAMPLES = 36;

/**
 * Gentle phase-offset breathing animation scalar (-1..1) for idle shards.
 * @param {number} elapsed
 * @param {number} index
 * @returns {number}
 */
function optionsPulse(elapsed, index) {
  return Math.sin(elapsed * 2.1 + index * 1.7);
}
class SceneRenderer {
  /**
   * Render the full interactive foreground over the stained glass rose window.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {{ reducedMotion: boolean, puzzle?: import('../core/puzzle.js').PuzzleEngine | null }} options
   */
  render(ctx, physics, options) {
    const { bounds } = physics;
    if (bounds.radius <= 0) return;

    ctx.save();
    this.drawReadabilityScrim(ctx, bounds);
    if (options.puzzle?.hasSplitLanes()) {
      this.drawSplitLanes(ctx, physics, options.puzzle);
    }
    this.drawTideCurrents(ctx, physics);
    this.drawSymmetryGuides(ctx, physics, options.puzzle ?? null);
    if (options.puzzle?.celebrationTimer > 0) {
      this.drawCelebrationBloom(ctx, bounds, options.puzzle.celebrationTimer);
    }
    this.drawMonochordStrings(ctx, physics, options.reducedMotion);
    if (options.puzzle) {
      this.drawPuzzleTargets(ctx, physics, options.puzzle);
      if (options.showGuides !== false) {
        this.drawGuidedCue(ctx, physics, options.puzzle);
      }
    }
    this.drawCollisionRipples(ctx, physics);
    this.drawSparkles(ctx, physics);
    this.drawShardTrails(ctx, physics);
    this.drawInvalidAxisGuides(ctx, physics);
    this.drawDragTether(ctx, physics);
    if (physics.movingShard) {
      this.drawMovingShard(ctx, physics);
    }
    this.drawSymmetryShards(ctx, physics);
    this.drawAxisHandle(ctx, physics, options.puzzle ?? null);
    if (options.showRatioBadges !== false) {
      this.drawRatioBadges(ctx, physics);
    }
    this.drawTideIndicator(ctx, physics);
    ctx.restore();
  }

  /**
   * Draw split upper/lower twin resonance lanes with a central brass divider bar,
   * lane labels, and a harmonic link line connecting the two simultaneous targets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawSplitLanes(ctx, physics, puzzle) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    const clipR = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const spanR = radius * ROSE_GEOMETRY.chordSpanRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, clipR, 0, TWO_PI);
    ctx.clip();

    // Subtle complementary tint washes separating upper (teal-sapphire) and lower (amber-violet) lanes
    const upperGrad = ctx.createLinearGradient(centerX, centerY - clipR, centerX, centerY);
    upperGrad.addColorStop(0, 'rgba(64, 190, 232, 0.14)');
    upperGrad.addColorStop(1, 'rgba(64, 190, 232, 0.03)');
    ctx.fillStyle = upperGrad;
    ctx.fillRect(centerX - clipR, centerY - clipR, clipR * 2, clipR);

    const lowerGrad = ctx.createLinearGradient(centerX, centerY, centerX, centerY + clipR);
    lowerGrad.addColorStop(0, 'rgba(222, 162, 86, 0.03)');
    lowerGrad.addColorStop(1, 'rgba(182, 118, 224, 0.14)');
    ctx.fillStyle = lowerGrad;
    ctx.fillRect(centerX - clipR, centerY, clipR * 2, clipR);

    // Central horizontal brass split-lane divider
    const bothLocked = puzzle.targets.length >= 2 && puzzle.targets.every((t) => t.locked);
    ctx.beginPath();
    ctx.moveTo(centerX - spanR, centerY);
    ctx.lineTo(centerX + spanR, centerY);
    ctx.strokeStyle = bothLocked
      ? 'rgba(116, 244, 198, 0.72)'
      : 'rgba(232, 196, 122, 0.44)';
    ctx.lineWidth = Math.max(1.2, radius * 0.005);
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Discreet lane tags near the inner left edge
    if (radius >= 120) {
      const fontSize = Math.max(8, Math.round(radius * 0.026));
      ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(130, 226, 245, 0.56)';
      ctx.fillText('UPPER LANE', centerX - spanR + 8, centerY - 6);
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(242, 206, 146, 0.56)';
      ctx.fillText('LOWER LANE', centerX - spanR + 8, centerY + 6);
    }

    // Twin resonance link connecting the active lane target beacons (2 or 3 targets)
    if (puzzle.targets.length >= 2) {
      const targetPoints = [];
      for (const t of puzzle.targets) {
        const str = strings.find((s) => s.id === t.stringId);
        if (!str) continue;
        const h = getChordHalfSpan(str.yRatio).xHalfRatio;
        targetPoints.push({
          x: centerX + (-h + t.targetP * 2 * h) * radius,
          y: centerY + str.yRatio * radius,
        });
      }
      if (targetPoints.length >= 2) {
        ctx.beginPath();
        targetPoints.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        if (targetPoints.length >= 3) ctx.closePath();
        if (bothLocked) {
          ctx.strokeStyle = 'rgba(116, 244, 198, 0.78)';
          ctx.lineWidth = Math.max(2, radius * 0.008);
        } else {
          ctx.setLineDash([4, 6]);
          ctx.strokeStyle = 'rgba(242, 212, 138, 0.30)';
          ctx.lineWidth = Math.max(1.1, radius * 0.0038);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.restore();
  }

  /**
   * Render luminous reversing ebb (← violet-sapphire) and flood (→ aqua-teal)
   * current ribbons with subtle directional arrowheads clipped to the rose glass.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawTideCurrents(ctx, physics) {
    const { bounds, tideParticles, tideStrength, tideState } = physics;
    const mag = Math.abs(tideStrength);
    if (mag < 0.04 || tideParticles.length === 0) return;

    const { centerX, centerY, radius } = bounds;
    const clipR = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const isFlood = tideState === 'flood';
    const dir = tideStrength >= 0 ? 1 : -1;
    const baseRgb = isFlood ? '94, 230, 245' : '164, 140, 255';

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, clipR, 0, TWO_PI);
    ctx.clip();

    // Very soft directional tint wash across the upstream side of the glass
    const wash = ctx.createLinearGradient(
      centerX - dir * clipR,
      centerY,
      centerX + dir * clipR,
      centerY
    );
    wash.addColorStop(0, `rgba(${baseRgb}, ${(mag * 0.10).toFixed(3)})`);
    wash.addColorStop(0.5, `rgba(${baseRgb}, ${(mag * 0.035).toFixed(3)})`);
    wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(centerX - clipR, centerY - clipR, clipR * 2, clipR * 2);

    ctx.lineCap = 'round';
    tideParticles.forEach((p, idx) => {
      const px = centerX + p.xRatio * radius;
      const py = centerY + p.yRatio * radius;
      const halfLen = (p.lengthRatio * (0.45 + mag * 0.75) * radius) * 0.5;
      const xTail = px - dir * halfLen;
      const xHead = px + dir * halfLen;

      const grad = ctx.createLinearGradient(xTail, py, xHead, py);
      const peakAlpha = p.alpha * mag * 0.42;
      grad.addColorStop(0, `rgba(${baseRgb}, 0)`);
      grad.addColorStop(0.7, `rgba(${baseRgb}, ${peakAlpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${baseRgb}, ${(peakAlpha * 1.15).toFixed(3)})`);

      ctx.beginPath();
      ctx.moveTo(xTail, py);
      ctx.lineTo(xHead, py);
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1.1, radius * 0.0052);
      ctx.stroke();

      // Subtle arrowhead chevron on every 3rd ribbon so direction reads instantaneously
      if (idx % 3 === 0) {
        const chev = Math.max(3, radius * 0.015);
        ctx.beginPath();
        ctx.moveTo(xHead - dir * chev, py - chev * 0.55);
        ctx.lineTo(xHead, py);
        ctx.lineTo(xHead - dir * chev, py + chev * 0.55);
        ctx.strokeStyle = `rgba(${baseRgb}, ${(peakAlpha * 1.1).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.0, radius * 0.004);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  /**
   * Compact gilded tide compass gauge inside the lower inner rim showing
   * current state (FLOOD → / ← EBB / SLACK) and live strength bar.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawTideIndicator(ctx, physics) {
    const { bounds, tideStrength, tideState } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 110) return;

    const mag = clamp(Math.abs(tideStrength), 0, 1);
    const pct = Math.round(mag * 100);
    const y = centerY + radius * 0.70;
    const pillW = Math.max(118, radius * 0.48);
    const pillH = Math.max(20, radius * 0.088);
    const r = pillH * 0.5;
    const xL = centerX - pillW * 0.5;
    const xR = centerX + pillW * 0.5;

    const isFlood = tideState === 'flood';
    const isEbb = tideState === 'ebb';
    const accent = isFlood ? '#6eeaf5' : isEbb ? '#b6a3ff' : '#e0c588';
    const label = isFlood
      ? `FLOOD → ${pct}%`
      : isEbb
        ? `← EBB ${pct}%`
        : '· SLACK ·';

    ctx.save();
    // Rounded backing pill
    ctx.beginPath();
    ctx.moveTo(xL + r, y - r);
    ctx.lineTo(xR - r, y - r);
    ctx.arc(xR - r, y, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(xL + r, y + r);
    ctx.arc(xL + r, y, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();

    ctx.fillStyle = 'rgba(10, 13, 24, 0.80)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isFlood
      ? 'rgba(94, 230, 245, 0.48)'
      : isEbb
        ? 'rgba(164, 140, 255, 0.48)'
        : 'rgba(219, 185, 118, 0.34)';
    ctx.stroke();

    // Subtle internal bidirectional strength bar along bottom edge of pill
    const barHalf = (pillW - pillH * 0.9) * 0.5;
    const barY = y + r * 0.56;
    ctx.beginPath();
    ctx.moveTo(centerX - barHalf, barY);
    ctx.lineTo(centerX + barHalf, barY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (mag > 0.02) {
      ctx.beginPath();
      ctx.moveTo(centerX, barY);
      ctx.lineTo(centerX + tideStrength * barHalf, barY);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const fontSize = Math.max(9, Math.round(radius * 0.032));
    ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.fillText(label, centerX, y - r * 0.16);
    ctx.restore();
  }

  /**
   * Soft radiant emerald-gold cathedral bloom when a puzzle is solved.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timer
   */
  drawCelebrationBloom(ctx, bounds, timer) {
    const strength = clamp(timer / 2.2, 0, 1);
    const { centerX, centerY, radius } = bounds;
    const bloomR = radius * (0.45 + (1 - strength) * 0.65);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, bloomR);
    grad.addColorStop(0, `rgba(255, 236, 168, ${(strength * 0.34).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(74, 214, 168, ${(strength * 0.22).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, bloomR, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw target ratio beacons, radial hold-to-lock progress rings, directional
   * alignment arrows, and locked emerald reward badges on puzzle target strings.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawPuzzleTargets(ctx, physics, puzzle) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 70) return;

    const fontSize = Math.max(9, Math.round(radius * 0.032));

    ctx.save();
    for (const target of puzzle.targets) {
      const str = strings.find((s) => s.id === target.stringId);
      if (!str) continue;

      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      const xStart = centerX - xHalfRatio * radius;
      const spanPx = 2 * xHalfRatio * radius;
      const tx = xStart + spanPx * target.targetP;
      const ty = centerY + str.yRatio * radius;
      const evalRes = target.evaluation;

      const beaconR = Math.max(10, radius * 0.042);

      // Horizontal guidance line from active shard bridge to target when off-target
      if (evalRes.hasDivider && str.divisionPoint !== null && !target.locked) {
        const bx = xStart + spanPx * str.divisionPoint;
        if (Math.abs(tx - bx) > 6) {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = evalRes.isAligned
            ? 'rgba(110, 231, 190, 0.85)'
            : `rgba(255, 224, 134, ${(0.28 + evalRes.proximity * 0.45).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, radius * 0.0042);
          ctx.beginPath();
          ctx.moveTo(bx, ty);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Soft ambient target halo
      const haloR = beaconR * (target.locked ? 2.1 + target.flash * 0.8 : 1.55 + evalRes.proximity * 0.45);
      const halo = ctx.createRadialGradient(tx, ty, beaconR * 0.2, tx, ty, haloR);
      if (target.locked) {
        halo.addColorStop(0, `rgba(92, 232, 184, ${(0.42 + target.flash * 0.4).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        const alpha = 0.22 + evalRes.proximity * 0.34;
        halo.addColorStop(0, `rgba(255, 214, 118, ${alpha.toFixed(3)})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(tx, ty, haloR, 0, TWO_PI);
      ctx.fill();

      // Base dashed target ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, beaconR, 0, TWO_PI);
      ctx.strokeStyle = target.locked
        ? 'rgba(110, 238, 194, 0.92)'
        : evalRes.isAligned
          ? 'rgba(255, 238, 168, 0.95)'
          : 'rgba(255, 218, 134, 0.56)';
      ctx.lineWidth = Math.max(1.5, radius * 0.005);
      if (!target.locked) ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();

      // Radial hold-to-lock progress arc (fills clockwise from top)
      if (target.lockProgress > 0.01) {
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + TWO_PI * clamp(target.lockProgress, 0, 1);
        ctx.beginPath();
        ctx.arc(tx, ty, beaconR + Math.max(3, radius * 0.01), startAngle, endAngle);
        ctx.strokeStyle = target.locked ? '#6ef2c4' : '#ffe899';
        ctx.lineWidth = Math.max(2.6, radius * 0.0095);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Inner hollow target diamond reticle
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(Math.PI / 4);
      const dSize = beaconR * 0.56;
      ctx.strokeStyle = target.locked ? '#eafff6' : 'rgba(255, 238, 188, 0.85)';
      ctx.lineWidth = Math.max(1.2, radius * 0.0042);
      ctx.strokeRect(-dSize, -dSize, dSize * 2, dSize * 2);
      ctx.restore();

      // Discreet compact target label pill below the beacon
      const arrow = evalRes.hasDivider && !target.locked && evalRes.direction !== 0
        ? (evalRes.direction > 0 ? ' →' : ' ←')
        : '';
      const text = target.locked
        ? `✓ ${target.segRatio}`
        : `${target.segRatio}${arrow}`;

      const pillH = Math.round(fontSize * 1.55);
      const pillW = Math.max(pillH * 1.8, text.length * fontSize * 0.68 + 12);
      const halfW = pillW * 0.5;
      const py = Math.min(bounds.height - pillH - 12, ty + beaconR + Math.max(12, radius * 0.048));
      const px = clamp(tx, halfW + 10, bounds.width - halfW - 10);
      const r = pillH * 0.5;

      ctx.beginPath();
      ctx.moveTo(px - halfW + r, py - r);
      ctx.lineTo(px + halfW - r, py - r);
      ctx.arc(px + halfW - r, py, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(px - halfW + r, py + r);
      ctx.arc(px - halfW + r, py, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();

      ctx.fillStyle = target.locked ? 'rgba(12, 42, 34, 0.90)' : 'rgba(22, 18, 12, 0.82)';
      ctx.fill();
      ctx.lineWidth = target.locked ? 1.4 : 1;
      ctx.strokeStyle = target.locked
        ? 'rgba(104, 238, 192, 0.85)'
        : 'rgba(235, 202, 128, 0.55)';
      ctx.stroke();

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = target.locked ? '#b9ffe4' : '#ffe9b2';
      ctx.fillText(text, px, py + 0.5);
    }

    ctx.restore();
  }

  drawReadabilityScrim(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const scrimR = radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    const grad = ctx.createRadialGradient(centerX, centerY, radius * 0.08, centerX, centerY, scrimR);
    grad.addColorStop(0, 'rgba(6, 8, 16, 0.34)');
    grad.addColorStop(0.65, 'rgba(8, 10, 20, 0.24)');
    grad.addColorStop(1, 'rgba(8, 10, 20, 0.14)');

    ctx.beginPath();
    ctx.arc(centerX, centerY, scrimR, 0, TWO_PI);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  /**
   * Draw adjustable symmetry axes (rotated by physics.axisAngle), ghost target
   * reference rays when misaligned, and the boundary ring.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine | null} puzzle
   */
  drawSymmetryGuides(ctx, physics, puzzle) {
    const { bounds, symmetryOrder, boundaryGlow, axisAngle } = physics;
    const { centerX, centerY, radius } = bounds;
    const guideR = radius * ROSE_GEOMETRY.shardBoundaryRatio;
    const axisChallenge = puzzle?.axisChallenge ?? null;
    const isAligned = axisChallenge ? axisChallenge.isAligned : true;
    const step = TWO_PI / symmetryOrder;

    ctx.save();

    // Faint emerald ghost reference axes at target angle when puzzle axis is misaligned
    if (axisChallenge && !isAligned) {
      ctx.save();
      ctx.strokeStyle = 'rgba(104, 238, 192, 0.28)';
      ctx.lineWidth = Math.max(1.0, radius * 0.0036);
      ctx.setLineDash([2, 6]);
      for (let i = 0; i < symmetryOrder; i += 1) {
        const a = -Math.PI / 2 + axisChallenge.targetAngleRad + i * step;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + Math.cos(a) * guideR, centerY + Math.sin(a) * guideR);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Active adjustable symmetry axes (emerald-gold when aligned, amber-coral when misaligned)
    const flash = axisChallenge?.flash ?? 0;
    ctx.strokeStyle = isAligned
      ? `rgba(116, 238, 194, ${(0.28 + flash * 0.45).toFixed(3)})`
      : 'rgba(255, 134, 118, 0.34)';
    ctx.lineWidth = Math.max(0.85, radius * (isAligned ? 0.0036 + flash * 0.003 : 0.0034));
    ctx.setLineDash(isAligned ? [6, 5] : [4, 5]);

    for (let i = 0; i < symmetryOrder; i += 1) {
      const a = -Math.PI / 2 + axisAngle + i * step;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX + Math.cos(a) * guideR, centerY + Math.sin(a) * guideR);
      ctx.stroke();
    }

    // Highlight primary axis ray subtly so rotation angle reads cleanly
    const primaryA = -Math.PI / 2 + axisAngle;
    ctx.setLineDash([]);
    ctx.strokeStyle = isAligned
      ? 'rgba(142, 248, 210, 0.52)'
      : 'rgba(255, 168, 132, 0.58)';
    ctx.lineWidth = Math.max(1.2, radius * 0.0046);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(primaryA) * guideR, centerY + Math.sin(primaryA) * guideR);
    ctx.stroke();

    // Circular boundary track ring (pulses on rim collision)
    const ringAlpha = 0.22 + clamp(boundaryGlow, 0, 1) * 0.52;
    ctx.strokeStyle = boundaryGlow > 0.05
      ? `rgba(255, 224, 152, ${ringAlpha.toFixed(3)})`
      : isAligned
        ? `rgba(182, 232, 200, ${ringAlpha.toFixed(3)})`
        : `rgba(235, 186, 134, ${ringAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.9, radius * (0.003 + boundaryGlow * 0.0045));
    ctx.beginPath();
    ctx.arc(centerX, centerY, guideR, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a gentle guided path arrow from the selected shard to the active target
   * beacon during onboarding (Level 1: Calm Symmetry).
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawGuidedCue(ctx, physics, puzzle) {
    const hint = puzzle.getGuidedHint();
    if (!hint.cueTargetId || !puzzle.getCurrentLevel().guided) return;

    const target = puzzle.targets.find((t) => t.id === hint.cueTargetId);
    const shard = physics.getSelectedShard();
    if (!target || !shard || target.locked) return;

    const str = physics.strings.find((s) => s.id === target.stringId);
    if (!str) return;

    const { bounds } = physics;
    const { xHalfRatio } = getChordHalfSpan(str.yRatio);
    const targetX = -xHalfRatio + target.targetP * (2 * xHalfRatio);
    const targetY = str.yRatio;

    const dist = Math.hypot(targetX - shard.xRatio, targetY - shard.yRatio);
    if (dist < 0.05) return;

    const from = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
    const to = normalizedToCanvas(targetX, targetY, bounds);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    if (len < 24) return;

    const ux = dx / len;
    const uy = dy / len;
    const startX = from.x + ux * (shard.sizeRatio * bounds.radius * 1.45);
    const startY = from.y + uy * (shard.sizeRatio * bounds.radius * 1.45);
    const endX = to.x - ux * Math.max(16, bounds.radius * 0.068);
    const endY = to.y - uy * Math.max(16, bounds.radius * 0.068);

    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(255, 226, 148, 0.52)';
    ctx.lineWidth = Math.max(1.3, bounds.radius * 0.0046);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Small arrowhead pointing toward the guided target
    ctx.setLineDash([]);
    const head = Math.max(6, bounds.radius * 0.022);
    const angle = Math.atan2(uy, ux);
    ctx.translate(endX, endY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-head, -head * 0.52);
    ctx.lineTo(-head, head * 0.52);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 226, 148, 0.72)';
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw subtle dotted perpendicular lines from off-axis (invalid) shards
   * to the nearest valid symmetry axis ray.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawInvalidAxisGuides(ctx, physics) {
    const { bounds, shards } = physics;
    ctx.save();
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = Math.max(0.9, bounds.radius * 0.003);

    for (const shard of shards) {
      if (shard.axisValid || !shard.axisAlignment) continue;
      const from = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const to = normalizedToCanvas(
        shard.axisAlignment.closestXRatio,
        shard.axisAlignment.closestYRatio,
        bounds
      );
      ctx.strokeStyle = 'rgba(255, 118, 128, 0.50)';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Render the interactive outer-rim axis rotation handle & compact angle readout pill.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine | null} puzzle
   */
  drawAxisHandle(ctx, physics, puzzle) {
    const { bounds, axisHandleHovered, axisHandleDragging } = physics;
    const { radius } = bounds;
    if (radius < 85) return;

    const handlePos = physics.getAxisHandlePosition();
    const pt = normalizedToCanvas(handlePos.xRatio, handlePos.yRatio, bounds);
    const axisChallenge = puzzle?.axisChallenge ?? null;
    const isAligned = axisChallenge ? axisChallenge.isAligned : true;
    const knobR = Math.max(6, radius * (axisHandleDragging ? 0.032 : axisHandleHovered ? 0.029 : 0.024));

    ctx.save();
    ctx.translate(pt.x, pt.y);

    // Outer grab aura
    if (axisHandleHovered || axisHandleDragging || !isAligned) {
      const auraR = knobR * (axisHandleDragging ? 2.1 : 1.7);
      const aura = ctx.createRadialGradient(0, 0, knobR * 0.2, 0, 0, auraR);
      aura.addColorStop(0, isAligned
        ? 'rgba(110, 238, 192, 0.48)'
        : 'rgba(255, 152, 116, 0.48)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, TWO_PI);
      ctx.fill();
    }

    // Rotate diamond knob tangentially to the rim
    ctx.rotate(physics.axisAngle + Math.PI / 4);
    ctx.fillStyle = isAligned ? '#7ff2c6' : '#ffab85';
    ctx.fillRect(-knobR * 0.65, -knobR * 0.65, knobR * 1.3, knobR * 1.3);
    ctx.lineWidth = Math.max(1.2, radius * 0.0042);
    ctx.strokeStyle = '#090a10';
    ctx.stroke();
    ctx.restore();

    // Compact angle badge next to knob showing live offset / alignment check
    const errDeg = axisChallenge ? Math.round(axisChallenge.errorDeg) : Math.round((physics.axisAngle * 180) / Math.PI);
    const arrow = axisChallenge && !isAligned
      ? (axisChallenge.direction < 0 ? ' ↺' : ' ↻')
      : '';
    const text = isAligned
      ? '✓ 0°'
      : `${errDeg > 0 ? '+' : ''}${errDeg}°${arrow}`;

    const fontSize = Math.max(9, Math.round(radius * 0.032));
    const pillH = Math.round(fontSize * 1.5);
    const pillW = Math.max(pillH * 1.8, text.length * fontSize * 0.66 + 12);
    const halfW = pillW * 0.5;
    const bx = clamp(pt.x, halfW + 10, bounds.width - halfW - 10);
    const by = clamp(pt.y - knobR - pillH * 0.72, pillH + 10, bounds.height - pillH - 10);
    const r = pillH * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx - halfW + r, by - r);
    ctx.lineTo(bx + halfW - r, by - r);
    ctx.arc(bx + halfW - r, by, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(bx - halfW + r, by + r);
    ctx.arc(bx - halfW + r, by, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();

    ctx.fillStyle = isAligned ? 'rgba(12, 42, 34, 0.90)' : 'rgba(42, 20, 18, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = isAligned
      ? 'rgba(110, 238, 192, 0.85)'
      : 'rgba(255, 146, 122, 0.80)';
    ctx.stroke();

    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isAligned ? '#bfffdf' : '#ffd2c2';
    ctx.fillText(text, bx, by + 0.5);
    ctx.restore();
  }

  /**
   * Render all six monochord strings with realistic multi-harmonic motion,
   * ghost envelopes, divided segments, harmonic ratio ticks, and brass bridges.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {boolean} reducedMotion
   */
  drawMonochordStrings(ctx, physics, reducedMotion) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;

    for (const str of strings) {
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (xHalfRatio <= 0.05) continue;

      const xStart = centerX - xHalfRatio * radius;
      const xEnd = centerX + xHalfRatio * radius;
      const spanPx = xEnd - xStart;
      const yBase = centerY + str.yRatio * radius;
      const tone = THEME.glass[str.colorKey] ?? THEME.glass.amber;
      const isDivided = str.divisionPoint !== null;
      const isRatioLocked = Boolean(str.detectedRatio?.isExact);

      ctx.save();

      // Subtle harmonic notch ticks along a divided string so players can aim ratios cleanly
      if (isDivided) {
        const tickHalf = Math.max(3.5, radius * 0.018);
        for (const div of HARMONIC_DIVISIONS) {
          const tx = xStart + spanPx * div.p;
          const isMatched = isRatioLocked && Math.abs(str.detectedRatio.targetP - div.p) < 0.001;
          ctx.beginPath();
          ctx.moveTo(tx, yBase - (isMatched ? tickHalf * 1.45 : tickHalf));
          ctx.lineTo(tx, yBase + (isMatched ? tickHalf * 1.45 : tickHalf));
          ctx.strokeStyle = isMatched
            ? 'rgba(255, 228, 148, 0.92)'
            : 'rgba(235, 214, 168, 0.24)';
          ctx.lineWidth = Math.max(0.8, radius * (isMatched ? 0.006 : 0.0028));
          ctx.stroke();
        }
      }

      // Draw either two independent vibrating segments or one undivided whole string
      if (isDivided) {
        const bridgeX = xStart + spanPx * str.divisionPoint;
        const leftColor = isRatioLocked ? '#ffe8a8' : tone.core;
        const rightColor = isRatioLocked ? '#ffd078' : THEME.glass.amber.core;

        this.drawStringSegment(ctx, xStart, bridgeX, yBase, str.leftSegment, {
          radius,
          color: leftColor,
          hovered: str.hovered,
          reducedMotion,
          dragPx: 0,
          dragLocalT: 0.5,
          ratioLockFlash: str.ratioLockFlash,
          tideSkew: physics.tideStrength,
        });

        this.drawStringSegment(ctx, bridgeX, xEnd, yBase, str.rightSegment, {
          radius,
          color: rightColor,
          hovered: str.hovered,
          reducedMotion,
          dragPx: 0,
          dragLocalT: 0.5,
          ratioLockFlash: str.ratioLockFlash,
          tideSkew: physics.tideStrength,
        });

        // Crisp gilded divider node / movable bridge pin on the string
        const nodeR = Math.max(4, radius * (isRatioLocked ? 0.019 : 0.0155));
        ctx.save();
        ctx.translate(bridgeX, yBase);
        if (isRatioLocked || str.ratioLockFlash > 0.04) {
          const haloR = nodeR * (2.0 + str.ratioLockFlash * 1.1);
          const halo = ctx.createRadialGradient(0, 0, nodeR * 0.2, 0, 0, haloR);
          halo.addColorStop(0, `rgba(255, 232, 152, ${(0.45 + str.ratioLockFlash * 0.45).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, TWO_PI);
          ctx.fill();
        }
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isRatioLocked ? '#fff2c4' : THEME.brass;
        ctx.fillRect(-nodeR * 0.65, -nodeR * 0.65, nodeR * 1.3, nodeR * 1.3);
        ctx.lineWidth = Math.max(1.1, radius * 0.004);
        ctx.strokeStyle = THEME.leadCame;
        ctx.stroke();
        ctx.restore();
      } else {
        this.drawStringSegment(ctx, xStart, xEnd, yBase, str.wholeSegment, {
          radius,
          color: tone.core,
          hovered: str.hovered,
          reducedMotion,
          dragPx: str.dragOffsetY * radius,
          dragLocalT: str.dragPosT,
          ratioLockFlash: 0,
          tideSkew: physics.tideStrength,
        });
      }

      // Fixed brass tuning pegs / bridges at both window rim endpoints
      const pegR = Math.max(3.2, radius * 0.0145);
      for (const px of [xStart, xEnd]) {
        const pegGrad = ctx.createRadialGradient(px - pegR * 0.25, yBase - pegR * 0.25, pegR * 0.1, px, yBase, pegR);
        pegGrad.addColorStop(0, '#fff2cb');
        pegGrad.addColorStop(0.55, THEME.brass);
        pegGrad.addColorStop(1, THEME.brassDark);

        ctx.beginPath();
        ctx.arc(px, yBase, pegR, 0, TWO_PI);
        ctx.fillStyle = pegGrad;
        ctx.fill();
        ctx.lineWidth = Math.max(1, radius * 0.0038);
        ctx.strokeStyle = THEME.leadCame;
        ctx.stroke();
      }

      // Discreet key hint label (1..6) on the left inner rim
      if (radius >= 95) {
        const fontSize = Math.max(9, Math.round(radius * 0.036));
        const isActive = str.amplitude > 0.0005 || isDivided;
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = str.hovered || isActive
          ? 'rgba(255, 244, 210, 0.94)'
          : 'rgba(235, 224, 198, 0.56)';
        ctx.fillText(str.key, xStart - pegR * 1.45, yBase);
      }

      ctx.restore();
    }
  }

  /**
   * Draw one physical vibrating string segment with motion-blur envelope ghosts,
   * resonance glow, crisp dark backing stroke, and multi-harmonic core curve.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x0
   * @param {number} x1
   * @param {number} yBase
   * @param {import('../physics/physics.js').StringSegmentState} seg
   * @param {{
   *   radius: number,
   *   color: string,
   *   hovered: boolean,
   *   reducedMotion: boolean,
   *   dragPx: number,
   *   dragLocalT: number,
   *   ratioLockFlash: number,
   *   tideSkew: number,
   * }} opts
   */
  drawStringSegment(ctx, x0, x1, yBase, seg, opts) {
    const span = x1 - x0;
    if (span <= 2) return;

    const { radius, color, hovered, reducedMotion, dragPx, dragLocalT, ratioLockFlash, tideSkew } = opts;
    const isVibrating = seg.peakEnvelope > 0.0004 || Math.abs(dragPx) > 0.25;

    // Triangular bow-pull curve helper when dragging a string directly
    const sampleDragY = (u) => {
      if (Math.abs(dragPx) <= 0.25) return 0;
      const p = clamp(dragLocalT, 0.08, 0.92);
      return u <= p ? dragPx * (u / p) : dragPx * ((1 - u) / (1 - p));
    };

    const traceLivePath = () => {
      ctx.beginPath();
      if (!isVibrating || (reducedMotion && Math.abs(dragPx) <= 0.25)) {
        // Fast 2-point straight chord when string is calm (skips 36 trig samples per pass)
        ctx.moveTo(x0, yBase);
        ctx.lineTo(x1, yBase);
        return;
      }
      for (let i = 0; i <= SEGMENT_SAMPLES; i += 1) {
        const u = i / SEGMENT_SAMPLES;
        const x = x0 + span * u;
        const wavePx = reducedMotion ? 0 : sampleSegmentDisplacement(seg, u, tideSkew) * radius;
        const y = yBase + wavePx + sampleDragY(u);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };

    // Realistic vibrating motion-blur envelope (subtle upper & lower humming ghost curves)
    if (!reducedMotion && seg.peakEnvelope > 0.0012) {
      const envPx = seg.peakEnvelope * radius;
      const ghostAlpha = clamp(envPx / (radius * 0.065), 0.06, 0.34);

      for (const sign of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= 24; i += 1) {
          const u = i / 24;
          const x = x0 + span * u;
          const y = yBase + sign * envPx * Math.sin(Math.PI * u) * 0.92;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = ghostAlpha;
        ctx.lineWidth = Math.max(1.4, radius * 0.006);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Multi-layered resonance glow behind vibrating / hovered / ratio-locked segment
    if (isVibrating || hovered || seg.glow > 0.01 || ratioLockFlash > 0.02) {
      const glowStrength = Math.max(seg.glow, hovered ? 0.38 : 0, ratioLockFlash * 0.9);
      const glowColor = ratioLockFlash > 0.2 ? '#ffe59c' : color;
      traceLivePath();
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineCap = 'round';
      // Wide soft atmospheric bloom halo
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = 0.14 + glowStrength * 0.26;
      ctx.lineWidth = Math.max(9, radius * (0.028 + glowStrength * 0.028));
      ctx.stroke();
      // Tighter luminous inner halo
      ctx.globalAlpha = 0.26 + glowStrength * 0.44;
      ctx.lineWidth = Math.max(4.8, radius * (0.015 + glowStrength * 0.018));
      ctx.stroke();
      ctx.restore();
    }

    // Dark backing stroke for crisp contrast over stained glass panes
    traceLivePath();
    ctx.strokeStyle = 'rgba(7, 8, 14, 0.82)';
    ctx.lineWidth = Math.max(3.1, radius * 0.0102);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Primary luminous core string
    traceLivePath();
    ctx.strokeStyle = isVibrating || hovered || ratioLockFlash > 0.15 ? '#fff8e4' : color;
    ctx.lineWidth = Math.max(1.5, radius * (isVibrating || hovered ? 0.0056 : 0.0044));
    ctx.stroke();

    // Crisp hot specular inner filament along vibrating / hovered strings
    if (isVibrating || hovered || ratioLockFlash > 0.15) {
      traceLivePath();
      ctx.strokeStyle = 'rgba(255, 255, 250, 0.72)';
      ctx.lineWidth = Math.max(0.75, radius * 0.0021);
      ctx.stroke();
    }

    // Soft glowing glass caustic bloom & traveling shimmer bead along vibrating segments
    if (isVibrating && !reducedMotion) {
      const causticAlpha = clamp(seg.glow * 0.24, 0, 0.24);
      if (causticAlpha > 0.02) {
        const midX = (x0 + x1) * 0.5;
        const cGrad = ctx.createRadialGradient(midX, yBase, 0, midX, yBase, span * 0.45);
        cGrad.addColorStop(0, color);
        cGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.globalAlpha = causticAlpha;
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(midX, yBase, span * 0.45, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      const beadU = 0.5 + 0.44 * Math.sin(seg.modes[0].phase * 0.35);
      const beadX = x0 + span * beadU;
      const beadY = yBase + sampleSegmentDisplacement(seg, beadU, tideSkew) * radius;
      ctx.beginPath();
      ctx.arc(beadX, beadY, Math.max(2, radius * (0.008 + seg.glow * 0.006)), 0, TWO_PI);
      ctx.fillStyle = '#fff9e6';
      ctx.globalAlpha = clamp(0.35 + seg.glow * 0.55, 0, 0.9);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Fine metallic filament sheen when calm
    if (!isVibrating && !hovered) {
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.45)';
      ctx.lineWidth = Math.max(0.7, radius * 0.0018);
      ctx.stroke();
    }
  }

  /**
   * Render glowing stained-glass sparkle motes spawned on locks, hits, and bounces.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawSparkles(ctx, physics) {
    const { bounds, sparkles } = physics;
    if (!sparkles || sparkles.length === 0) return;

    ctx.save();
    for (const sp of sparkles) {
      const progress = clamp(sp.age / sp.duration, 0, 1);
      const fade = (1 - progress) * (1 - progress);
      const pt = normalizedToCanvas(sp.xRatio, sp.yRatio, bounds);
      const r = Math.max(1.2, sp.sizeRatio * bounds.radius * (1.2 - progress * 0.6));
      const tone = THEME.glass[sp.colorKey] ?? THEME.glass.amber;

      ctx.globalAlpha = fade * 0.9;
      ctx.fillStyle = progress < 0.3 ? '#fff9e6' : tone.core;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draw expanding resonance ripples for string hits, boundary bounces, and exact ratio locks.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawCollisionRipples(ctx, physics) {
    const { bounds, ripples, symmetryOrder } = physics;
    if (ripples.length === 0) return;

    const rimRadiusPx = bounds.radius * ROSE_GEOMETRY.shardBoundaryRatio;

    ctx.save();
    for (const ripple of ripples) {
      const progress = clamp(ripple.age / ripple.duration, 0, 1);
      const fade = (1 - progress) * (1 - progress);
      const tone = THEME.glass[ripple.colorKey] ?? THEME.glass.amber;

      if (ripple.kind === 'boundary') {
        const copies = ripple.mirrored ? symmetryOrder : 1;
        const step = TWO_PI / copies;
        const arcHalf = 0.09 + progress * 0.14 * ripple.strength;

        for (let i = 0; i < copies; i += 1) {
          const angle = ripple.angleRadians + i * step;
          ctx.beginPath();
          ctx.arc(bounds.centerX, bounds.centerY, rimRadiusPx, angle - arcHalf, angle + arcHalf);
          ctx.strokeStyle = i === 0 ? '#fff2cb' : tone.core;
          ctx.globalAlpha = fade * (i === 0 ? 0.9 : 0.42);
          ctx.lineWidth = Math.max(2, bounds.radius * (0.018 - progress * 0.01));
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      } else {
        const isRatio = ripple.kind === 'ratio';
        const copies = ripple.mirrored
          ? getShardSymmetryCopies({ xRatio: ripple.xRatio, yRatio: ripple.yRatio }, symmetryOrder)
          : [{ xRatio: ripple.xRatio, yRatio: ripple.yRatio, isPrimary: true }];

        const maxExpand = isRatio ? 0.18 : 0.11 + ripple.strength * 0.05;
        const ringR = bounds.radius * (0.02 + progress * maxExpand);

        for (const copy of copies) {
          const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR, 0, TWO_PI);
          ctx.strokeStyle = isRatio
            ? (copy.isPrimary ? '#ffeaa8' : '#e6b85c')
            : (copy.isPrimary ? '#fff6dc' : tone.core);
          ctx.globalAlpha = fade * (copy.isPrimary ? (isRatio ? 0.95 : 0.85) : 0.34);
          ctx.lineWidth = Math.max(1.2, bounds.radius * (copy.isPrimary ? (isRatio ? 0.011 : 0.0085) : 0.005));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  drawShardTrails(ctx, physics) {
    const { bounds, shards, symmetryOrder } = physics;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const shard of shards) {
      if (shard.trail.length < 2) continue;

      const tone = THEME.glass[shard.colorKey] ?? THEME.glass.amber;
      const baseWidth = Math.max(2, shard.sizeRatio * bounds.radius * 0.42);

      for (let i = 0; i < symmetryOrder; i += 1) {
        const angle = (i / symmetryOrder) * TWO_PI;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const isPrimary = i === 0;

        for (let t = 1; t < shard.trail.length; t += 1) {
          const p0 = shard.trail[t - 1];
          const p1 = shard.trail[t];
          const frac = t / shard.trail.length;
          const ageFade = clamp(1 - p1.age / 0.34, 0, 1);

          const x0 = bounds.centerX + (p0.xRatio * cos - p0.yRatio * sin) * bounds.radius;
          const y0 = bounds.centerY + (p0.xRatio * sin + p0.yRatio * cos) * bounds.radius;
          const x1 = bounds.centerX + (p1.xRatio * cos - p1.yRatio * sin) * bounds.radius;
          const y1 = bounds.centerY + (p1.xRatio * sin + p1.yRatio * cos) * bounds.radius;

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = isPrimary ? tone.core : tone.mid;
          ctx.globalAlpha = frac * ageFade * (isPrimary ? 0.52 : 0.24);
          ctx.lineWidth = Math.max(1, baseWidth * frac * (isPrimary ? 1 : 0.65));
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  drawDragTether(ctx, physics) {
    const { bounds, shards } = physics;
    const dragged = shards.find((s) => s.dragging);
    if (!dragged) return;

    const dist = Math.hypot(dragged.targetXRatio - dragged.xRatio, dragged.targetYRatio - dragged.yRatio);
    if (dist < 0.015) return;

    const from = normalizedToCanvas(dragged.xRatio, dragged.yRatio, bounds);
    const to = normalizedToCanvas(dragged.targetXRatio, dragged.targetYRatio, bounds);

    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(255, 232, 174, 0.55)';
    ctx.lineWidth = Math.max(1.1, bounds.radius * 0.0038);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 240, 200, 0.68)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, Math.max(2.5, bounds.radius * 0.009), 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Render the autonomous moving shard drifter (Level 3: Reversing Tides)
   * along with its faint figure-8 path preview, trailing ribbon, and collision pulse.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawMovingShard(ctx, physics) {
    const ms = physics.movingShard;
    if (!ms) return;
    const { bounds } = physics;
    const { centerX, centerY, radius } = bounds;

    // 1. Faint dashed orbit preview (figure-8 or 3-lobe rose curve) so players can time holds fairly
    ctx.save();
    ctx.beginPath();
    const samples = ms.pattern === 'rose4' ? 128 : ms.pattern === 'rose3' ? 96 : 64;
    for (let i = 0; i <= samples; i += 1) {
      const a = (i / samples) * TWO_PI;
      const pt = physics.sampleMovingShardPath(a, ms);
      const px = centerX + pt.xRatio * radius;
      const py = centerY + pt.yRatio * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.setLineDash([3, 8]);
    ctx.strokeStyle = 'rgba(222, 118, 168, 0.24)';
    ctx.lineWidth = Math.max(0.9, radius * 0.003);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Tapering motion trail
    if (ms.trail.length >= 2) {
      ctx.lineCap = 'round';
      for (let i = 1; i < ms.trail.length; i += 1) {
        const p0 = ms.trail[i - 1];
        const p1 = ms.trail[i];
        const frac = i / ms.trail.length;
        const fade = clamp(1 - p1.age / 0.42, 0, 1);
        ctx.beginPath();
        ctx.moveTo(centerX + p0.xRatio * radius, centerY + p0.yRatio * radius);
        ctx.lineTo(centerX + p1.xRatio * radius, centerY + p1.yRatio * radius);
        ctx.strokeStyle = 'rgba(235, 116, 174, 0.6)';
        ctx.globalAlpha = frac * fade * 0.52;
        ctx.lineWidth = Math.max(1.2, ms.radiusRatio * radius * 0.55 * frac);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 3. Rotating prismatic ruby-violet star shard
    const sx = centerX + ms.xRatio * radius;
    const sy = centerY + ms.yRatio * radius;
    const r = Math.max(6, ms.radiusRatio * radius);

    // Soft danger halo
    const auraR = r * (2.0 + ms.flash * 0.9);
    const aura = ctx.createRadialGradient(sx, sy, r * 0.15, sx, sy, auraR);
    aura.addColorStop(0, `rgba(255, 112, 152, ${(0.42 + ms.flash * 0.45).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(148, 86, 224, ${(0.18 + ms.flash * 0.25).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sx, sy, auraR, 0, TWO_PI);
    ctx.fill();

    // Overlapping counter-rotated squares forming an 8-point prism
    ctx.translate(sx, sy);
    for (const offset of [0, Math.PI / 4]) {
      ctx.save();
      ctx.rotate(ms.rotation + offset);
      const s = r * (offset === 0 ? 0.92 : 0.78);
      ctx.fillStyle = ms.flash > 0.2
        ? '#ffe8f0'
        : offset === 0
          ? '#e85d8e'
          : '#9b6bff';
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.lineWidth = Math.max(1.1, radius * 0.004);
      ctx.strokeStyle = '#090a10';
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }

    // Inner bright core jewel
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, TWO_PI);
    ctx.fillStyle = '#fff2f7';
    ctx.fill();

    ctx.restore();
  }

  drawSymmetryShards(ctx, physics) {
    const { bounds, shards, symmetryOrder, selectedShardIndex } = physics;
    // Compute N-fold reflected copies ONCE per shard and reuse across polygon & draw passes
    const copiesPerShard = new Array(shards.length);
    for (let i = 0; i < shards.length; i += 1) {
      copiesPerShard[i] = getShardSymmetryCopies(shards[i], symmetryOrder);
    }

    const selected = shards[selectedShardIndex];
    const selectedCopies = copiesPerShard[selectedShardIndex];
    if (selected && selectedCopies) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < selectedCopies.length; i += 1) {
        const copy = selectedCopies[i];
        const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      const polyAlpha = selected.isMoving ? 0.36 : 0.22;
      ctx.strokeStyle = `rgba(242, 214, 148, ${polyAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.9, bounds.radius * (selected.isMoving ? 0.004 : 0.003));
      ctx.stroke();
      ctx.restore();
    }

    for (let shardIdx = 0; shardIdx < shards.length; shardIdx += 1) {
      const shard = shards[shardIdx];
      const copies = copiesPerShard[shardIdx];
      const isSelected = shardIdx === selectedShardIndex;
      const idleBreath = optionsPulse(physics.elapsed, shardIdx);
      const speedRatio = clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1);
      const sizePx = shard.sizeRatio * bounds.radius;
      const isDividing = shard.dividingStringId !== null;
      for (let c = 0; c < copies.length; c += 1) {
        const copy = copies[c];
        if (copy.isPrimary) continue;
        const pos = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        this.drawShardFacet(ctx, pos.x, pos.y, sizePx, copy.rotation, shard.colorKey, {
          isPrimary: false,
          isSelected,
          isHovered: false,
          isDragging: shard.dragging,
          isMoving: shard.isMoving,
          isDividing,
          axisValid: shard.axisValid,
          speedRatio,
          idlePulse: idleBreath,
          hitFlash: shard.hitFlash,
          boundaryFlash: shard.boundaryFlash,
          vx: shard.vx,
          vy: shard.vy,
        });
      }
    }

    for (let shardIdx = 0; shardIdx < shards.length; shardIdx += 1) {
      const shard = shards[shardIdx];
      const pos = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const isSelected = shardIdx === selectedShardIndex;
      this.drawShardFacet(ctx, pos.x, pos.y, shard.sizeRatio * bounds.radius, shard.rotation, shard.colorKey, {
        isPrimary: true,
        isSelected,
        isHovered: shard.hovered,
        isDragging: shard.dragging,
        isMoving: shard.isMoving,
        isDividing: shard.dividingStringId !== null,
        axisValid: shard.axisValid,
        speedRatio: clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1),
        idlePulse: optionsPulse(physics.elapsed, shardIdx),
        hitFlash: shard.hitFlash,
        boundaryFlash: shard.boundaryFlash,
        vx: shard.vx,
        vy: shard.vy,
      });
    }
  }

  /**
   * Draw clean floating ratio badges above divided monochord strings.
   * Gold highlight badge when locked on an exact harmonic ratio.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawRatioBadges(ctx, physics) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 100) return;

    const fontSize = Math.max(10, Math.round(radius * 0.036));
    const padX = Math.max(6, fontSize * 0.6);
    const pillH = Math.round(fontSize * 1.65);

    ctx.save();
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const str of strings) {
      if (str.divisionPoint === null || !str.detectedRatio) continue;
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      const xStart = centerX - xHalfRatio * radius;
      const bridgeX = xStart + (2 * xHalfRatio * radius) * str.divisionPoint;
      const yBase = centerY + str.yRatio * radius;
      const ratio = str.detectedRatio;

      const label = ratio.isExact
        ? `${ratio.segRatio} · ${ratio.interval} (${ratio.pitchRatio})`
        : `${ratio.segRatio} · ${ratio.pitchRatio}`;

      const pillW = Math.max(pillH * 2, label.length * fontSize * 0.64 + padX * 2);
      const halfW = pillW * 0.5;
      const bx = clamp(bridgeX, halfW + 12, bounds.width - halfW - 12);
      const by = Math.max(pillH + 12, yBase - Math.max(24, radius * 0.11));
      const r = pillH * 0.5;

      // Rounded pill silhouette using pure arc/line segments for wide compatibility
      const xL = bx - halfW;
      const xR = bx + halfW;
      const yT = by - r;
      const yB = by + r;

      ctx.beginPath();
      ctx.moveTo(xL + r, yT);
      ctx.lineTo(xR - r, yT);
      ctx.arc(xR - r, by, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(xL + r, yB);
      ctx.arc(xL + r, by, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();

      ctx.fillStyle = ratio.isExact
        ? 'rgba(34, 26, 12, 0.90)'
        : 'rgba(11, 14, 24, 0.82)';
      ctx.fill();

      ctx.lineWidth = ratio.isExact ? 1.5 : 1;
      ctx.strokeStyle = ratio.isExact
        ? `rgba(255, 224, 134, ${(0.78 + str.ratioLockFlash * 0.22).toFixed(3)})`
        : 'rgba(219, 185, 118, 0.36)';
      ctx.stroke();

      ctx.fillStyle = ratio.isExact ? '#ffefc0' : '#d6ceb8';
      ctx.fillText(label, bx, by + 0.5);
    }

    ctx.restore();
  }

  drawShardFacet(ctx, x, y, sizePx, rotation, colorKey, flags) {
    const tone = THEME.glass[colorKey] ?? THEME.glass.amber;
    const breath = flags.idlePulse ?? 0;
    // Supple squash & stretch proportional to speed, plus gentle idle breathing pulse
    const stretch = 1 + flags.speedRatio * 0.14 + flags.hitFlash * 0.12 + breath * 0.03;
    const squash = 1 - flags.speedRatio * 0.06 + flags.hitFlash * 0.06 + breath * 0.03;
    const h = sizePx * 1.18 * stretch;
    const w = sizePx * 0.72 * squash;

    ctx.save();
    ctx.translate(x, y);

    if (flags.isPrimary && (flags.isSelected || flags.isMoving || flags.hitFlash > 0.05 || flags.boundaryFlash > 0.05 || flags.isDividing)) {
      const auraR = sizePx * (1.72 + flags.speedRatio * 0.45 + flags.hitFlash * 0.55 + (flags.isSelected ? 0.14 : 0));
      const aura = ctx.createRadialGradient(0, 0, sizePx * 0.15, 0, 0, auraR);
      const strength = clamp(
        (flags.isSelected ? 0.18 : 0.12) + flags.speedRatio * 0.24 + flags.hitFlash * 0.4 + (flags.isDividing ? 0.16 : 0),
        0,
        0.78
      );
      aura.addColorStop(0, flags.hitFlash > 0.25 || flags.isDividing
        ? `rgba(255, 242, 200, ${strength.toFixed(3)})`
        : tone.core);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = strength * 0.88;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    if (flags.isPrimary && flags.speedRatio > 0.1) {
      const moveAngle = Math.atan2(flags.vy, flags.vx);
      const chevronR = sizePx * (1.58 + flags.speedRatio * 0.2);
      ctx.save();
      ctx.rotate(moveAngle);
      ctx.beginPath();
      ctx.moveTo(chevronR + sizePx * 0.22, 0);
      ctx.lineTo(chevronR - sizePx * 0.06, -sizePx * 0.18);
      ctx.lineTo(chevronR - sizePx * 0.06, sizePx * 0.18);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 240, 200, ${(0.3 + flags.speedRatio * 0.5).toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    ctx.rotate(rotation);

    if (!flags.isPrimary) {
      ctx.globalAlpha = clamp(
        (flags.isSelected ? 0.62 : 0.44) + flags.hitFlash * 0.28 + flags.speedRatio * 0.1,
        0,
        0.92
      );
    }

    if (flags.isPrimary) {
      ctx.save();
      const ringR = sizePx * (flags.isDragging ? 1.48 : flags.isMoving ? 1.42 : 1.34);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TWO_PI);

      // Clear valid (emerald) vs invalid (coral-ruby dashed) position highlight
      if (flags.boundaryFlash > 0.2) {
        ctx.strokeStyle = `rgba(255, 168, 120, ${(0.65 + flags.boundaryFlash * 0.35).toFixed(3)})`;
      } else if (flags.isDividing || flags.axisValid) {
        ctx.strokeStyle = flags.isSelected || flags.isDragging || flags.hitFlash > 0.2
          ? 'rgba(116, 244, 198, 0.94)'
          : 'rgba(92, 224, 178, 0.62)';
      } else {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = flags.isSelected || flags.isDragging
          ? 'rgba(255, 118, 130, 0.90)'
          : 'rgba(255, 118, 130, 0.56)';
      }

      ctx.lineWidth = Math.max(1.2, sizePx * (flags.isSelected ? 0.08 : 0.06));
      ctx.stroke();
      ctx.restore();
    }

    // Fast translucent drop-shadow diamond (avoids expensive CPU shadowBlur convolution on mobile)
    if (flags.isPrimary) {
      ctx.beginPath();
      ctx.moveTo(0, -h + 3);
      ctx.lineTo(w + 2, 3);
      ctx.lineTo(0, h + 3);
      ctx.lineTo(-w - 2, 3);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fill();
    }

    const grad = ctx.createLinearGradient(0, -h, 0, h);
    grad.addColorStop(0, '#fff7e2');
    grad.addColorStop(0.28, tone.core);
    grad.addColorStop(0.68, tone.mid);
    grad.addColorStop(1, tone.deep);

    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    if (flags.hitFlash > 0.04) {
      ctx.save();
      ctx.globalAlpha = flags.hitFlash * (flags.isPrimary ? 0.58 : 0.36);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.restore();
    }

    // Four-facet cut stained-glass jewel shading for rich crystal depth
    // Upper-left (brightest key light)
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 250, 232, 0.36)';
    ctx.fill();

    // Upper-right (soft secondary highlight)
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 244, 212, 0.14)';
    ctx.fill();

    // Lower-right (deep beveled shadow facet)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(8, 10, 20, 0.28)';
    ctx.fill();

    // Lower-left (subtle cool shadow bevel)
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.lineTo(0, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(12, 16, 30, 0.14)';
    ctx.fill();

    // Re-trace outer diamond outline for lead came
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();

    ctx.lineWidth = Math.max(1.4, sizePx * (flags.isPrimary ? 0.095 : 0.07));
    ctx.strokeStyle = flags.isPrimary && (flags.isSelected || flags.isDividing || flags.hitFlash > 0.2)
      ? '#f5dca2'
      : THEME.leadCame;
    ctx.stroke();

    // Fine internal facet came ribs
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, h);
    ctx.moveTo(-w, 0);
    ctx.lineTo(w, 0);
    ctx.lineWidth = Math.max(0.8, sizePx * 0.042);
    ctx.strokeStyle = 'rgba(9, 10, 16, 0.52)';
    ctx.stroke();

    // Crisp specular ridge highlight along upper-left crystal facet
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.80);
    ctx.lineTo(-w * 0.44, -h * 0.07);
    ctx.lineTo(0, -h * 0.15);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 253, 244, 0.52)';
    ctx.fill();

    // Tiny apex star-glint on primary active / dividing / selected shards
    if (flags.isPrimary && (flags.isSelected || flags.isDividing || flags.isHovered || flags.hitFlash > 0.15)) {
      const glintR = Math.max(1.8, sizePx * (0.20 + Math.max(0, breath) * 0.04));
      ctx.save();
      ctx.translate(0, -h * 0.72);
      ctx.strokeStyle = 'rgba(255, 252, 236, 0.92)';
      ctx.lineWidth = Math.max(0.9, sizePx * 0.048);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-glintR, 0);
      ctx.lineTo(glintR, 0);
      ctx.moveTo(0, -glintR);
      ctx.lineTo(0, glintR);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}


  return { SceneRenderer };
  });

  __define('js/ui/ui.js', function (__require) {
/**
 * Polished UI / HUD controller module for Kaleido Monochord.
 * Owns DOM bindings for target ratio chips, live timer, progress bar, tide pill,
 * pause/restart buttons, pause overlay modal, and throttled diagnostics drawer.
 */

/**
 * Format elapsed seconds as zero-padded MM:SS.
 * @param {number} seconds
 * @returns {string}
 */
function formatTimer(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
class UIManager {
  /**
   * @param {{
   *   onToggleLight?: () => void,
   *   onToggleInfo?: () => void,
   *   onToggleMute?: () => void,
   *   onMusicVolume?: (value: number) => void,
   *   onSfxVolume?: (value: number) => void,
   *   onTogglePause?: () => void,
   *   onMenuPlay?: () => void,
   *   onReturnToMenu?: () => void,
   *   onOpenHowTo?: () => void,
   *   onCloseHowTo?: () => void,
   *   onOpenSettings?: () => void,
   *   onCloseSettings?: () => void,
   *   onToggleFullscreen?: () => void,
   *   onToggleReducedMotion?: () => void,
   *   onToggleGuides?: () => void,
   *   onToggleBadges?: () => void,
   *   onToggleTideAssist?: () => void,
   *   onChangeDefaultSymmetry?: (order: number) => void,
   *   onResetSettings?: () => void,
   *   onResetProgress?: () => void,
   *   onOpenLevels?: () => void,
   *   onCloseLevels?: () => void,
   *   onSelectLevel?: (index: number) => void,
   *   onFlipTide?: () => void,
   *   onCycleSymmetry?: () => void,
   *   onReset?: () => void,
   *   onRestartAll?: () => void,
   *   onNextPuzzle?: () => void,
   * }} [callbacks]
   */
  constructor(callbacks = {}) {
    this.onToggleLight = callbacks.onToggleLight ?? (() => {});
    this.onToggleInfo = callbacks.onToggleInfo ?? (() => {});
    this.onToggleMute = callbacks.onToggleMute ?? (() => {});
    this.onMusicVolume = callbacks.onMusicVolume ?? (() => {});
    this.onSfxVolume = callbacks.onSfxVolume ?? (() => {});
    this.onTogglePause = callbacks.onTogglePause ?? (() => {});
    this.onMenuPlay = callbacks.onMenuPlay ?? (() => {});
    this.onReturnToMenu = callbacks.onReturnToMenu ?? (() => {});
    this.onOpenHowTo = callbacks.onOpenHowTo ?? (() => {});
    this.onCloseHowTo = callbacks.onCloseHowTo ?? (() => {});
    this.onOpenSettings = callbacks.onOpenSettings ?? (() => {});
    this.onCloseSettings = callbacks.onCloseSettings ?? (() => {});
    this.onToggleFullscreen = callbacks.onToggleFullscreen ?? (() => {});
    this.onToggleReducedMotion = callbacks.onToggleReducedMotion ?? (() => {});
    this.onToggleGuides = callbacks.onToggleGuides ?? (() => {});
    this.onToggleBadges = callbacks.onToggleBadges ?? (() => {});
    this.onToggleTideAssist = callbacks.onToggleTideAssist ?? (() => {});
    this.onChangeDefaultSymmetry = callbacks.onChangeDefaultSymmetry ?? (() => {});
    this.onResetSettings = callbacks.onResetSettings ?? (() => {});
    this.onResetProgress = callbacks.onResetProgress ?? (() => {});
    this.onOpenLevels = callbacks.onOpenLevels ?? (() => {});
    this.onCloseLevels = callbacks.onCloseLevels ?? (() => {});
    this.onSelectLevel = callbacks.onSelectLevel ?? (() => {});
    this.onFlipTide = callbacks.onFlipTide ?? (() => {});
    this.onCycleSymmetry = callbacks.onCycleSymmetry ?? (() => {});
    this.onReset = callbacks.onReset ?? (() => {});
    this.onRestartAll = callbacks.onRestartAll ?? (() => {});
    this.onNextPuzzle = callbacks.onNextPuzzle ?? (() => {});

    this.elements = {
      uiRoot: document.getElementById('ui-root'),
      btnNext: document.getElementById('btn-next'),
      btnLevels: document.getElementById('btn-levels'),
      btnTide: document.getElementById('btn-tide'),
      btnPause: document.getElementById('btn-pause'),
      btnReset: document.getElementById('btn-reset'),
      btnSymmetry: document.getElementById('btn-symmetry'),
      btnMute: document.getElementById('btn-mute'),
      btnShimmer: document.getElementById('btn-shimmer'),
      btnInfo: document.getElementById('btn-info'),
      sliderMusic: document.getElementById('slider-music'),
      sliderSfx: document.getElementById('slider-sfx'),
      infoAudio: document.getElementById('info-audio'),

      // Main menu, How to Play & Settings overlays
      mainMenuOverlay: document.getElementById('main-menu-overlay'),
      menuProgress: document.getElementById('menu-progress'),
      btnMenuPlay: document.getElementById('btn-menu-play'),
      btnMenuLevels: document.getElementById('btn-menu-levels'),
      btnMenuHowTo: document.getElementById('btn-menu-howto'),
      btnMenuSettings: document.getElementById('btn-menu-settings'),

      howtoOverlay: document.getElementById('howto-overlay'),
      btnHowToPlay: document.getElementById('btn-howto-play'),
      btnHowToLevels: document.getElementById('btn-howto-levels'),
      btnHowToBack: document.getElementById('btn-howto-back'),

      settingsOverlay: document.getElementById('settings-overlay'),
      btnSettingsMute: document.getElementById('btn-settings-mute'),
      labelSettingsMusic: document.getElementById('label-settings-music'),
      labelSettingsSfx: document.getElementById('label-settings-sfx'),
      sliderSettingsMusic: document.getElementById('slider-settings-music'),
      sliderSettingsSfx: document.getElementById('slider-settings-sfx'),
      btnSettingsFullscreen: document.getElementById('btn-settings-fullscreen'),
      btnSettingsLight: document.getElementById('btn-settings-light'),
      btnSettingsMotion: document.getElementById('btn-settings-motion'),
      selectSettingsSymmetry: document.getElementById('select-settings-symmetry'),
      btnSettingsGuides: document.getElementById('btn-settings-guides'),
      btnSettingsBadges: document.getElementById('btn-settings-badges'),
      btnSettingsTideAssist: document.getElementById('btn-settings-tide-assist'),
      btnSettingsResetDefaults: document.getElementById('btn-settings-reset-defaults'),
      btnSettingsResetProgress: document.getElementById('btn-settings-reset-progress'),
      btnSettingsBack: document.getElementById('btn-settings-back'),

      // Level selection screen modal
      levelSelectOverlay: document.getElementById('level-select-overlay'),
      levelSelectProgress: document.getElementById('level-select-progress'),
      levelGrid: document.getElementById('level-grid'),
      btnLevelsClose: document.getElementById('btn-levels-close'),
      btnLevelsContinue: document.getElementById('btn-levels-continue'),
      btnLevelsStart1: document.getElementById('btn-levels-start-1'),
      btnLevelsMenu: document.getElementById('btn-levels-menu'),
      btnPauseLevels: document.getElementById('btn-pause-levels'),

      // Top mission strip
      puzzleBadge: document.getElementById('puzzle-badge'),
      puzzleName: document.getElementById('puzzle-name'),
      puzzleTimer: document.getElementById('puzzle-timer'),
      puzzleIntegrity: document.getElementById('puzzle-integrity'),
      puzzleProgressFill: document.getElementById('puzzle-progress-fill'),
      puzzleProgressText: document.getElementById('puzzle-progress-text'),
      puzzleScore: document.getElementById('puzzle-score'),

      // Victory overlay screen
      victoryOverlay: document.getElementById('victory-overlay'),
      victoryBadge: document.getElementById('victory-badge'),
      victoryTitle: document.getElementById('victory-title'),
      victorySubtitle: document.getElementById('victory-subtitle'),
      victoryStars: document.getElementById('victory-stars'),
      victoryNewBest: document.getElementById('victory-new-best'),
      victoryTime: document.getElementById('victory-time'),
      victoryAccuracy: document.getElementById('victory-accuracy'),
      victoryAccuracyBonus: document.getElementById('victory-accuracy-bonus'),
      victoryTimeBonus: document.getElementById('victory-time-bonus'),
      victoryScore: document.getElementById('victory-score'),
      victoryBest: document.getElementById('victory-best'),
      btnVictoryNext: document.getElementById('btn-victory-next'),
      btnVictoryRetry: document.getElementById('btn-victory-retry'),
      btnVictoryLevels: document.getElementById('btn-victory-levels'),
      btnVictoryMenu: document.getElementById('btn-victory-menu'),

      // Failure overlay screen
      failureOverlay: document.getElementById('failure-overlay'),
      failureBadge: document.getElementById('failure-badge'),
      failureTitle: document.getElementById('failure-title'),
      failureSubtitle: document.getElementById('failure-subtitle'),
      failureReason: document.getElementById('failure-reason'),
      failureProgress: document.getElementById('failure-progress'),
      failureLocked: document.getElementById('failure-locked'),
      failureScore: document.getElementById('failure-score'),
      btnFailureRetry: document.getElementById('btn-failure-retry'),
      btnFailureLevels: document.getElementById('btn-failure-levels'),
      btnFailureMenu: document.getElementById('btn-failure-menu'),

      // Bottom target ratio chips & guided hint pill
      targetChips: document.getElementById('target-chips'),
      guidePill: document.getElementById('guide-pill'),

      // Pause / Timeout overlay modal
      pauseOverlay: document.getElementById('pause-overlay'),
      pauseTitle: document.getElementById('pause-title'),
      pauseLevel: document.getElementById('pause-level'),
      pauseTimer: document.getElementById('pause-timer'),
      pauseProgress: document.getElementById('pause-progress'),
      pauseScore: document.getElementById('pause-score'),
      pauseTide: document.getElementById('pause-tide'),
      btnResume: document.getElementById('btn-resume'),
      btnPauseRestart: document.getElementById('btn-pause-restart'),
      btnPauseHowTo: document.getElementById('btn-pause-howto'),
      btnPauseSettings: document.getElementById('btn-pause-settings'),
      btnPauseMenu: document.getElementById('btn-pause-menu'),

      // Info drawer
      infoPanel: document.getElementById('hud-info-panel'),
      infoMode: document.getElementById('info-mode'),
      infoPuzzle: document.getElementById('info-puzzle'),
      infoScore: document.getElementById('info-score'),
      infoTargets: document.getElementById('info-targets'),
      infoAccuracy: document.getElementById('info-accuracy'),
      infoAxis: document.getElementById('info-axis'),
      infoTide: document.getElementById('info-tide'),
      infoSymmetry: document.getElementById('info-symmetry'),
      infoShard: document.getElementById('info-shard'),
      infoSpeed: document.getElementById('info-speed'),
      infoLastHit: document.getElementById('info-last-hit'),
      infoCollisions: document.getElementById('info-collisions'),
      infoRatio: document.getElementById('info-ratio'),
      infoDivided: document.getElementById('info-divided'),
      infoStrings: document.getElementById('info-strings'),
      infoViewport: document.getElementById('info-viewport'),
      infoDpr: document.getElementById('info-dpr'),
      infoFps: document.getElementById('info-fps'),
      infoPointer: document.getElementById('info-pointer'),
      infoPolar: document.getElementById('info-polar'),
      infoKeys: document.getElementById('info-keys'),

      statusText: document.getElementById('status-text'),
      statusDot: document.getElementById('status-dot'),
    };

    /** @type {boolean} */
    this.infoOpen = false;
    /** @type {number} */
    this.lastHudRefresh = 0;
    /** @type {string} */
    this.lastPuzzleSig = '';
    /** @type {string} */
    this.lastTimerText = '';
    /** @type {string} */
    this.lastProgressSig = '';
    /** @type {string} */
    this.lastChipsSig = '';
    /** @type {string} */
    this.lastTideSig = '';
    /** @type {string} */
    this.lastPauseSig = '';
    /** @type {string} */
    this.lastGuideText = '';
    /** @type {string} */
    this.lastLevelSelectSig = '';
    /** @type {string} */
    this.lastOutcomeSig = '';
    /** @type {string} */
    this.lastIntegritySig = '';
    /** @type {string} */
    this.lastAudioSig = '';

    this.handleNextClick = () => this.onNextPuzzle();
    this.handleMenuPlayClick = () => this.onMenuPlay();
    this.handleReturnToMenuClick = () => this.onReturnToMenu();
    this.handleOpenHowToClick = () => this.onOpenHowTo();
    this.handleCloseHowToClick = () => this.onCloseHowTo();
    this.handleOpenSettingsClick = () => this.onOpenSettings();
    this.handleCloseSettingsClick = () => this.onCloseSettings();
    this.handleFullscreenClick = () => this.onToggleFullscreen();
    this.handleMotionClick = () => this.onToggleReducedMotion();
    this.handleGuidesClick = () => this.onToggleGuides();
    this.handleBadgesClick = () => this.onToggleBadges();
    this.handleTideAssistClick = () => this.onToggleTideAssist();
    this.handleSymmetrySelect = (e) => {
      const val = Number(e?.target?.value ?? 6);
      this.onChangeDefaultSymmetry(val);
    };
    this.handleResetDefaultsClick = () => this.onResetSettings();
    this.handleResetProgressClick = () => this.onResetProgress();
    this.handleMuteClick = () => this.onToggleMute();
    this.handleMusicInput = (e) => {
      const val = Number(e?.target?.value ?? 0.38);
      this.onMusicVolume(val);
    };
    this.handleSfxInput = (e) => {
      const val = Number(e?.target?.value ?? 0.72);
      this.onSfxVolume(val);
    };
    this.handleOpenLevelsClick = () => this.onOpenLevels();
    this.handleCloseLevelsClick = () => this.onCloseLevels();
    this.handleStartLevel1Click = () => this.onSelectLevel(0);
    this.handleTideClick = () => this.onFlipTide();
    this.handlePauseClick = () => this.onTogglePause();
    this.handleSymmetryClick = () => this.onCycleSymmetry();
    this.handleResetClick = () => this.onReset();
    this.handleRestartAllClick = () => this.onRestartAll();
    this.handleLightClick = () => this.onToggleLight();
    this.handleInfoClick = () => this.onToggleInfo();

    this.elements.btnNext?.addEventListener('click', this.handleNextClick);
    this.elements.btnMenuPlay?.addEventListener('click', this.handleMenuPlayClick);
    this.elements.btnMenuLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnMenuHowTo?.addEventListener('click', this.handleOpenHowToClick);
    this.elements.btnMenuSettings?.addEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnHowToPlay?.addEventListener('click', this.handleMenuPlayClick);
    this.elements.btnHowToLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnHowToBack?.addEventListener('click', this.handleCloseHowToClick);
    this.elements.btnSettingsMute?.addEventListener('click', this.handleMuteClick);
    this.elements.sliderSettingsMusic?.addEventListener('input', this.handleMusicInput);
    this.elements.sliderSettingsSfx?.addEventListener('input', this.handleSfxInput);
    this.elements.btnSettingsFullscreen?.addEventListener('click', this.handleFullscreenClick);
    this.elements.btnSettingsLight?.addEventListener('click', this.handleLightClick);
    this.elements.btnSettingsMotion?.addEventListener('click', this.handleMotionClick);
    this.elements.selectSettingsSymmetry?.addEventListener('change', this.handleSymmetrySelect);
    this.elements.btnSettingsGuides?.addEventListener('click', this.handleGuidesClick);
    this.elements.btnSettingsBadges?.addEventListener('click', this.handleBadgesClick);
    this.elements.btnSettingsTideAssist?.addEventListener('click', this.handleTideAssistClick);
    this.elements.btnSettingsResetDefaults?.addEventListener('click', this.handleResetDefaultsClick);
    this.elements.btnSettingsResetProgress?.addEventListener('click', this.handleResetProgressClick);
    this.elements.btnSettingsBack?.addEventListener('click', this.handleCloseSettingsClick);
    this.elements.btnVictoryNext?.addEventListener('click', this.handleNextClick);
    this.elements.btnVictoryRetry?.addEventListener('click', this.handleResetClick);
    this.elements.btnVictoryLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnVictoryMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnFailureRetry?.addEventListener('click', this.handleResetClick);
    this.elements.btnFailureLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnFailureMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnLevelsClose?.addEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsContinue?.addEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsStart1?.addEventListener('click', this.handleStartLevel1Click);
    this.elements.btnLevelsMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnPauseLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnPauseHowTo?.addEventListener('click', this.handleOpenHowToClick);
    this.elements.btnPauseSettings?.addEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnPauseMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnTide?.addEventListener('click', this.handleTideClick);
    this.elements.btnPause?.addEventListener('click', this.handlePauseClick);
    this.elements.btnReset?.addEventListener('click', this.handleResetClick);
    this.elements.btnSymmetry?.addEventListener('click', this.handleSymmetryClick);
    this.elements.btnMute?.addEventListener('click', this.handleMuteClick);
    this.elements.sliderMusic?.addEventListener('input', this.handleMusicInput);
    this.elements.sliderSfx?.addEventListener('input', this.handleSfxInput);
    this.elements.btnShimmer?.addEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.addEventListener('click', this.handleInfoClick);
    this.elements.btnResume?.addEventListener('click', this.handlePauseClick);
    this.elements.btnPauseRestart?.addEventListener('click', this.handleResetClick);
  }

  /**
   * Toggle Main Menu, How to Play, and Settings screen visibility cleanly.
   * @param {{ showMenu: boolean, showHowTo: boolean, showSettings: boolean }} screens
   */
  setScreenVisibility(screens) {
    const anyMenuScreen = screens.showMenu || screens.showHowTo || screens.showSettings;
    if (this.elements.uiRoot) {
      this.elements.uiRoot.dataset.screen = anyMenuScreen ? 'menu' : 'active';
    }
    if (this.elements.mainMenuOverlay) {
      this.elements.mainMenuOverlay.hidden = !screens.showMenu;
    }
    if (this.elements.howtoOverlay) {
      this.elements.howtoOverlay.hidden = !screens.showHowTo;
    }
    if (this.elements.settingsOverlay) {
      this.elements.settingsOverlay.hidden = !screens.showSettings;
    }
  }

  /**
   * Sync display & gameplay options inside the Settings modal.
   * @param {{
   *   ambientLight: boolean,
   *   reducedMotion: boolean,
   *   symmetryOrder: number,
   *   showGuides: boolean,
   *   showRatioBadges: boolean,
   *   tideAssist: boolean,
   *   isFullscreen: boolean,
   *   fullscreenSupported: boolean,
   * }} opts
   */
  setSettingsState(opts) {
    if (this.elements.btnSettingsFullscreen) {
      this.elements.btnSettingsFullscreen.disabled = !opts.fullscreenSupported;
      this.elements.btnSettingsFullscreen.textContent = !opts.fullscreenSupported
        ? 'Unavailable'
        : opts.isFullscreen
          ? 'Exit'
          : 'Enter';
      this.elements.btnSettingsFullscreen.setAttribute('aria-pressed', String(opts.isFullscreen));
    }
    if (this.elements.btnSettingsMotion) {
      this.elements.btnSettingsMotion.textContent = opts.reducedMotion ? 'On' : 'Off';
      this.elements.btnSettingsMotion.setAttribute('aria-pressed', String(opts.reducedMotion));
    }
    if (this.elements.selectSettingsSymmetry) {
      this.elements.selectSettingsSymmetry.value = String(opts.symmetryOrder);
    }
    if (this.elements.btnSettingsGuides) {
      this.elements.btnSettingsGuides.textContent = opts.showGuides ? 'On' : 'Off';
      this.elements.btnSettingsGuides.setAttribute('aria-pressed', String(opts.showGuides));
    }
    if (this.elements.btnSettingsBadges) {
      this.elements.btnSettingsBadges.textContent = opts.showRatioBadges ? 'On' : 'Off';
      this.elements.btnSettingsBadges.setAttribute('aria-pressed', String(opts.showRatioBadges));
    }
    if (this.elements.btnSettingsTideAssist) {
      this.elements.btnSettingsTideAssist.textContent = opts.tideAssist ? 'On' : 'Off';
      this.elements.btnSettingsTideAssist.setAttribute('aria-pressed', String(opts.tideAssist));
    }
    this.setLightEnabled(opts.ambientLight);
  }

  /**
   * Sync audio mute button, volume sliders, and status indicator cleanly.
   * @param {{ muted: boolean, musicVolume: number, sfxVolume: number, status: string }} audio
   */
  setAudioState(audio) {
    const musicPct = Math.round(audio.musicVolume * 100);
    const sfxPct = Math.round(audio.sfxVolume * 100);
    const sig = `${audio.muted}:${musicPct}:${sfxPct}:${audio.status}`;
    if (sig === this.lastAudioSig) return;
    this.lastAudioSig = sig;

    if (this.elements.btnMute) {
      this.elements.btnMute.textContent = audio.muted ? 'Muted' : 'Sound';
      this.elements.btnMute.setAttribute('aria-pressed', String(!audio.muted));
    }
    if (this.elements.btnSettingsMute) {
      this.elements.btnSettingsMute.textContent = audio.muted ? 'Muted' : 'On';
      this.elements.btnSettingsMute.setAttribute('aria-pressed', String(!audio.muted));
    }
    if (this.elements.labelSettingsMusic) {
      this.elements.labelSettingsMusic.textContent = `${musicPct}%`;
    }
    if (this.elements.labelSettingsSfx) {
      this.elements.labelSettingsSfx.textContent = `${sfxPct}%`;
    }
    if (this.elements.sliderMusic) {
      this.elements.sliderMusic.value = String(audio.musicVolume);
    }
    if (this.elements.sliderSettingsMusic) {
      this.elements.sliderSettingsMusic.value = String(audio.musicVolume);
    }
    if (this.elements.sliderSfx) {
      this.elements.sliderSfx.value = String(audio.sfxVolume);
    }
    if (this.elements.sliderSettingsSfx) {
      this.elements.sliderSettingsSfx.value = String(audio.sfxVolume);
    }
    if (this.elements.infoAudio) {
      this.elements.infoAudio.textContent = audio.status;
    }
  }

  /**
   * Update harmony integrity pips in the top mission strip on levels with a moving hazard.
   * @param {number} hits
   * @param {number | null} maxHits
   */
  setIntegrity(hits, maxHits) {
    if (!this.elements.puzzleIntegrity) return;
    if (maxHits === null || maxHits <= 0) {
      if (this.lastIntegritySig !== 'hidden') {
        this.lastIntegritySig = 'hidden';
        this.elements.puzzleIntegrity.hidden = true;
      }
      return;
    }

    const remaining = Math.max(0, maxHits - hits);
    const sig = `${remaining}/${maxHits}`;
    if (sig === this.lastIntegritySig) return;
    this.lastIntegritySig = sig;

    this.elements.puzzleIntegrity.hidden = false;
    this.elements.puzzleIntegrity.textContent = `${'◆'.repeat(remaining)}${'◇'.repeat(maxHits - remaining)}`;
    this.elements.puzzleIntegrity.title = `Harmony integrity: ${remaining} of ${maxHits} remaining`;
  }

  /**
   * Update subtle saved-progress summary line on the Main Menu.
   * @param {number} completedCount
   * @param {number} totalLevels
   * @param {number} totalStars
   * @param {number} maxStars
   * @param {number} totalBestScore
   */
  setMenuProgress(completedCount, totalLevels, totalStars, maxStars, totalBestScore) {
    if (!this.elements.menuProgress) return;
    if (completedCount <= 0 && totalStars <= 0 && totalBestScore <= 0) {
      this.elements.menuProgress.hidden = true;
      return;
    }
    this.elements.menuProgress.hidden = false;
    this.elements.menuProgress.textContent =
      `★ ${totalStars}/${maxStars} · ${completedCount}/${totalLevels} Cleared · Best ${totalBestScore} pts`;
  }

  /**
   * Control dedicated Victory and Failure overlay screens cleanly.
   * @param {'none' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'} outcome
   * @param {{
   *   levelLabel: string,
   *   timerSeconds: number,
   *   accuracyPct: number,
   *   score: number,
   *   bestScore: number,
   *   progressPct: number,
   *   lockedText: string,
   *   stars?: number,
   *   accuracyBonus?: number,
   *   timeBonus?: number,
   *   isNewBestScore?: boolean,
   * }} summary
   */
  setOutcomeScreen(outcome, summary) {
    const timerStr = formatTimer(summary.timerSeconds);
    const stars = Math.min(3, Math.max(0, Math.floor(summary.stars ?? 0)));
    const accBonus = Math.max(0, Math.round(summary.accuracyBonus ?? 0));
    const timeBonus = Math.max(0, Math.round(summary.timeBonus ?? 0));
    const isNewBest = Boolean(summary.isNewBestScore);
    const sig = `${outcome}:${summary.levelLabel}:${timerStr}:${summary.score}:${summary.bestScore}:${summary.progressPct}:${summary.lockedText}:${stars}:${accBonus}:${timeBonus}:${isNewBest}`;
    if (sig === this.lastOutcomeSig) return;
    this.lastOutcomeSig = sig;

    const showVictory = outcome === 'victory' || outcome === 'grand_victory';
    const showFailure = outcome === 'timeout' || outcome === 'shattered';

    if (this.elements.victoryOverlay) {
      this.elements.victoryOverlay.hidden = !showVictory;
    }
    if (this.elements.failureOverlay) {
      this.elements.failureOverlay.hidden = !showFailure;
    }

    if (showVictory) {
      const isGrand = outcome === 'grand_victory';
      if (this.elements.victoryBadge) {
        this.elements.victoryBadge.textContent = isGrand ? 'Campaign Complete' : 'Harmony Achieved';
      }
      if (this.elements.victoryTitle) {
        this.elements.victoryTitle.textContent = isGrand ? 'Grand Harmony' : 'Level Complete';
      }
      if (this.elements.victorySubtitle) this.elements.victorySubtitle.textContent = summary.levelLabel;
      if (this.elements.victoryStars) {
        const starText = stars > 0 ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '';
        this.elements.victoryStars.textContent = starText;
        this.elements.victoryStars.hidden = stars <= 0;
        this.elements.victoryStars.setAttribute('aria-label', `${stars} of 3 stars earned`);
      }
      if (this.elements.victoryNewBest) {
        this.elements.victoryNewBest.hidden = !isNewBest;
      }
      if (this.elements.victoryTime) this.elements.victoryTime.textContent = timerStr;
      if (this.elements.victoryAccuracy) this.elements.victoryAccuracy.textContent = `${summary.accuracyPct}%`;
      if (this.elements.victoryAccuracyBonus) this.elements.victoryAccuracyBonus.textContent = `+${accBonus} pts`;
      if (this.elements.victoryTimeBonus) this.elements.victoryTimeBonus.textContent = `+${timeBonus} pts`;
      if (this.elements.victoryScore) this.elements.victoryScore.textContent = `${summary.score} pts`;
      if (this.elements.victoryBest) this.elements.victoryBest.textContent = `${summary.bestScore} pts`;
      if (this.elements.btnVictoryNext) {
        this.elements.btnVictoryNext.textContent = isGrand ? 'Replay Campaign' : 'Next Level';
      }
    }

    if (showFailure) {
      const isTimeout = outcome === 'timeout';
      if (this.elements.failureBadge) {
        this.elements.failureBadge.textContent = isTimeout ? 'Time Expired' : 'Harmony Shattered';
      }
      if (this.elements.failureTitle) {
        this.elements.failureTitle.textContent = isTimeout ? 'Time Up' : 'Puzzle Failed';
      }
      if (this.elements.failureSubtitle) this.elements.failureSubtitle.textContent = summary.levelLabel;
      if (this.elements.failureReason) {
        this.elements.failureReason.textContent = isTimeout
          ? 'Countdown reached 00:00'
          : 'Too many moving shard impacts';
      }
      if (this.elements.failureProgress) this.elements.failureProgress.textContent = `${summary.progressPct}%`;
      if (this.elements.failureLocked) this.elements.failureLocked.textContent = summary.lockedText;
      if (this.elements.failureScore) this.elements.failureScore.textContent = `${summary.score} pts`;
    }
  }

  /**
   * Show or hide the polished Level Selection Screen and render all 5 level cards
   * with difficulty diamonds, earned stars, best time/accuracy, feature tags, unlock states, and best scores.
   * @param {boolean} open
   * @param {Array<{
   *   index: number, number: number, name: string, description: string,
   *   difficulty: number, difficultyLabel: string, accentKey: string,
   *   targetCount: number, timeLimitSeconds: number | null, splitLanes: boolean,
   *   hasMovingShard: boolean, hasAxisDrift: boolean,
   *   unlocked: boolean, completed: boolean, bestScore: number, isCurrent: boolean,
   *   bestStars?: number, bestTime?: number | null, bestAccuracy?: number,
   * }>} levels
   * @param {number} unlockedCount
   * @param {{ totalStars?: number, maxTotalStars?: number, totalBestScore?: number } | null} [totals]
   */
  setLevelSelectOpen(open, levels, unlockedCount, totals = null) {
    const tStars = totals?.totalStars ?? 0;
    const tMax = totals?.maxTotalStars ?? levels.length * 3;
    const tBest = totals?.totalBestScore ?? 0;
    const sig = `${open}:${unlockedCount}:${tStars}:${tBest}:${levels.map((l) => `${l.unlocked ? 1 : 0}${l.completed ? 1 : 0}${l.isCurrent ? 1 : 0}${l.bestScore}:${l.bestStars ?? 0}:${l.bestTime ?? ''}`).join('|')}`;
    if (sig === this.lastLevelSelectSig) return;
    this.lastLevelSelectSig = sig;

    if (this.elements.btnLevels) {
      this.elements.btnLevels.setAttribute('aria-pressed', String(open));
    }
    if (this.elements.levelSelectOverlay) {
      this.elements.levelSelectOverlay.hidden = !open;
    }
    if (!open) return;

    if (this.elements.levelSelectProgress) {
      if (totals) {
        this.elements.levelSelectProgress.textContent =
          `${unlockedCount} / ${levels.length} Unlocked · ★ ${tStars} / ${tMax} · ${tBest} pts`;
      } else {
        this.elements.levelSelectProgress.textContent = `${unlockedCount} / ${levels.length} Unlocked`;
      }
    }

    const grid = this.elements.levelGrid;
    if (!grid) return;
    grid.innerHTML = '';

    for (const lvl of levels) {
      const card = document.createElement('button');
      card.type = 'button';
      const classes = ['level-card'];
      if (lvl.unlocked) classes.push('unlocked');
      else classes.push('locked');
      if (lvl.completed) classes.push('completed');
      if (lvl.isCurrent) classes.push('current');
      card.className = classes.join(' ');
      card.dataset.accent = lvl.accentKey;
      card.dataset.levelIndex = String(lvl.index);
      card.disabled = !lvl.unlocked;
      card.setAttribute('aria-label', `Level ${lvl.number}: ${lvl.name}, ${lvl.difficultyLabel}, ${lvl.unlocked ? 'Unlocked' : 'Locked'}`);

      // Card header row: numeral + status pill
      const head = document.createElement('div');
      head.className = 'level-card-head';
      const num = document.createElement('span');
      num.className = 'level-num';
      num.textContent = String(lvl.number).padStart(2, '0');
      const status = document.createElement('span');
      status.className = 'level-status';
      status.textContent = lvl.completed
        ? `✓ ${lvl.bestScore} pts`
        : lvl.isCurrent
          ? 'Current'
          : lvl.unlocked
            ? 'Ready'
            : 'Locked';
      head.appendChild(num);
      head.appendChild(status);
      card.appendChild(head);

      // Level title
      const title = document.createElement('h3');
      title.className = 'level-card-title';
      title.textContent = lvl.name;
      card.appendChild(title);

      // Difficulty diamond pips + label
      const diffRow = document.createElement('div');
      diffRow.className = 'level-diff-row';
      const pips = document.createElement('span');
      pips.className = 'level-diff-pips';
      const filled = '◆'.repeat(lvl.difficulty);
      const empty = '◇'.repeat(Math.max(0, 5 - lvl.difficulty));
      pips.textContent = `${filled}${empty}`;
      const diffLabel = document.createElement('span');
      diffLabel.className = 'level-diff-label';
      diffLabel.textContent = lvl.difficultyLabel;
      diffRow.appendChild(pips);
      diffRow.appendChild(diffLabel);
      card.appendChild(diffRow);

      // Compact feature tags
      const tags = document.createElement('div');
      tags.className = 'level-tags';
      const tagTexts = [
        `${lvl.targetCount} Target${lvl.targetCount > 1 ? 's' : ''}`,
        lvl.timeLimitSeconds ? `${lvl.timeLimitSeconds}s` : 'Untimed',
      ];
      if (lvl.splitLanes) tagTexts.push('Split Lanes');
      if (lvl.hasMovingShard) tagTexts.push('Moving Shard');
      if (lvl.hasAxisDrift) tagTexts.push('Drifting Axis');
      for (const t of tagTexts) {
        const tag = document.createElement('span');
        tag.className = 'level-tag';
        tag.textContent = t;
        tags.appendChild(tag);
      }
      card.appendChild(tags);

      // Earned stars & personal best metadata
      const starRow = document.createElement('div');
      starRow.className = 'level-card-stars';
      const earnedStars = Math.min(3, Math.max(0, Math.floor(lvl.bestStars ?? 0)));
      const starsSpan = document.createElement('span');
      starsSpan.textContent = `${'★'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}`;
      starRow.appendChild(starsSpan);
      if (lvl.completed) {
        const metaParts = [];
        if (lvl.bestTime !== null && lvl.bestTime !== undefined) metaParts.push(`${lvl.bestTime.toFixed(1)}s`);
        if (lvl.bestAccuracy && lvl.bestAccuracy > 0) metaParts.push(`${Math.round(lvl.bestAccuracy * 100)}%`);
        if (metaParts.length > 0) {
          const metaSpan = document.createElement('span');
          metaSpan.className = 'level-card-meta';
          metaSpan.textContent = metaParts.join(' · ');
          starRow.appendChild(metaSpan);
        }
      }
      card.appendChild(starRow);

      // Footer cue
      const foot = document.createElement('span');
      foot.className = 'level-card-foot';
      foot.textContent = lvl.unlocked
        ? (lvl.completed ? 'Replay Level' : 'Play Level')
        : `Clear Level ${lvl.number - 1} to unlock`;
      card.appendChild(foot);

      if (lvl.unlocked) {
        card.addEventListener('click', () => this.onSelectLevel(lvl.index));
      }
      grid.appendChild(card);
    }
  }

  /**
   * Update pause overlay modal, pause button label, and status indicator dot.
   * @param {boolean} paused
   * @param {{
   *   levelLabel: string,
   *   timerSeconds: number,
   *   progressPct: number,
   *   score: number,
   *   tideState: string,
   *   tideStrength: number,
   * }} summary
   */
  setPaused(paused, summary) {
    const isTimeout = summary.mode === 'timeout';
    const timerStr = formatTimer(summary.timerSeconds);
    const tidePct = Math.round(Math.abs(summary.tideStrength) * 100);
    const tideText = summary.tideState === 'flood'
      ? `Flood → ${tidePct}%`
      : summary.tideState === 'ebb'
        ? `← Ebb ${tidePct}%`
        : 'Slack';
    const sig = `${paused}:${isTimeout}:${summary.levelLabel}:${timerStr}:${summary.progressPct}:${summary.score}:${tideText}`;
    if (sig === this.lastPauseSig) return;
    this.lastPauseSig = sig;

    if (this.elements.btnPause) {
      this.elements.btnPause.textContent = paused && !isTimeout ? 'Resume' : 'Pause';
      this.elements.btnPause.setAttribute('aria-pressed', String(paused && !isTimeout));
    }
    if (this.elements.pauseOverlay) {
      this.elements.pauseOverlay.hidden = !paused;
    }
    if (this.elements.pauseTitle) {
      this.elements.pauseTitle.textContent = isTimeout ? 'Time Up' : 'Paused';
    }
    if (this.elements.btnResume) {
      this.elements.btnResume.hidden = isTimeout;
    }
    if (this.elements.btnPauseRestart) {
      this.elements.btnPauseRestart.textContent = isTimeout ? 'Try Again' : 'Restart Puzzle';
      this.elements.btnPauseRestart.className = isTimeout ? 'hud-btn hud-btn-primary' : 'hud-btn';
    }
    if (this.elements.statusDot) {
      this.elements.statusDot.dataset.paused = String(paused);
    }
    if (paused) {
      if (this.elements.pauseLevel) this.elements.pauseLevel.textContent = summary.levelLabel;
      if (this.elements.pauseTimer) this.elements.pauseTimer.textContent = timerStr;
      if (this.elements.pauseProgress) this.elements.pauseProgress.textContent = `${summary.progressPct}%`;
      if (this.elements.pauseScore) this.elements.pauseScore.textContent = `${summary.score} pts`;
      if (this.elements.pauseTide) this.elements.pauseTide.textContent = tideText;
    }
  }

  /**
   * Update live tide button state, text, and percentage strength indicator.
   * @param {'flood' | 'ebb' | 'slack'} state
   * @param {number} strength
   */
  setTideState(state, strength) {
    const pct = Math.round(Math.abs(strength) * 100);
    const bucket = Math.round(pct / 5) * 5;
    const sig = `${state}:${bucket}`;
    if (!this.elements.btnTide || sig === this.lastTideSig) return;
    this.lastTideSig = sig;

    this.elements.btnTide.dataset.tide = state;
    this.elements.btnTide.textContent = state === 'flood'
      ? `Flood → ${pct}%`
      : state === 'ebb'
        ? `← Ebb ${pct}%`
        : 'Slack';
  }

  /**
   * Update mission strip (level, timer, progress bar, score) and bottom target ratio chips.
   * @param {{
   *   index: number,
   *   total: number,
   *   name: string,
   *   score: number,
   *   timerSeconds: number,
   *   progressPct: number,
   *   targets: Array<{ locked: boolean, segRatio: string, stringKey: string, interval: string, lockProgress: number }>,
   *   axisChallenge: { isAligned: boolean, errorDeg: number },
   *   solved: boolean,
   *   allComplete: boolean,
   * }} info
   */
  setPuzzleHeader(info) {
    // 1. Timer (updates only when whole second ticks or urgency changes)
    const timerText = formatTimer(info.timerSeconds);
    const urgent = Boolean(info.timerUrgent);
    const timerSig = `${timerText}:${urgent}`;
    if (timerSig !== this.lastTimerText && this.elements.puzzleTimer) {
      this.lastTimerText = timerSig;
      this.elements.puzzleTimer.textContent = timerText;
      this.elements.puzzleTimer.dataset.urgent = String(urgent);
    }

    // 2. Smooth progress bar & percentage text
    const progSig = `${info.progressPct}`;
    if (progSig !== this.lastProgressSig) {
      this.lastProgressSig = progSig;
      if (this.elements.puzzleProgressFill) {
        this.elements.puzzleProgressFill.style.width = `${info.progressPct}%`;
      }
      if (this.elements.puzzleProgressText) {
        this.elements.puzzleProgressText.textContent = `${info.progressPct}%`;
      }
    }

    // 3. Level badge, name, score, and Next/Replay button
    const headerSig = `${info.index}:${info.score}:${info.solved}:${info.allComplete}`;
    if (headerSig !== this.lastPuzzleSig) {
      this.lastPuzzleSig = headerSig;
      if (this.elements.puzzleBadge) {
        this.elements.puzzleBadge.textContent = `${info.index}/${info.total}`;
      }
      if (this.elements.puzzleName) {
        this.elements.puzzleName.textContent = info.allComplete ? 'Grand Harmony' : info.name;
      }
      if (this.elements.puzzleScore) {
        this.elements.puzzleScore.textContent = `${info.score} pts`;
      }
      if (this.elements.btnNext) {
        this.elements.btnNext.hidden = !info.solved;
        this.elements.btnNext.textContent = info.allComplete ? 'Replay' : 'Next';
      }
    }

    // 4. Target ratio chips + Axis alignment chip in bottom bar
    const axisDeg = Math.round(info.axisChallenge.errorDeg);
    const chipsSig = [
      info.targets.map((t) => `${t.stringKey}:${t.segRatio}:${t.locked ? 1 : 0}:${Math.round(t.lockProgress * 10)}`).join('|'),
      info.axisChallenge.isAligned ? 'A1' : `A0:${axisDeg}`,
    ].join('#');

    if (chipsSig !== this.lastChipsSig && this.elements.targetChips) {
      this.lastChipsSig = chipsSig;
      this.elements.targetChips.innerHTML = '';

      for (const target of info.targets) {
        const chip = document.createElement('span');
        const activeLock = !target.locked && target.lockProgress > 0.05;
        chip.className = target.locked
          ? 'ratio-chip locked'
          : activeLock
            ? 'ratio-chip locking'
            : 'ratio-chip';
        chip.textContent = target.locked
          ? `✓ S${target.stringKey} ${target.segRatio}`
          : `S${target.stringKey} ${target.segRatio}`;
        chip.title = `String ${target.stringKey}: ${target.segRatio} (${target.interval})`;
        this.elements.targetChips.appendChild(chip);
      }

      const axisChip = document.createElement('span');
      axisChip.className = info.axisChallenge.isAligned ? 'ratio-chip locked' : 'ratio-chip invalid';
      axisChip.textContent = info.axisChallenge.isAligned
        ? '✓ Axis 0°'
        : `Axis ${axisDeg > 0 ? '+' : ''}${axisDeg}°`;
      axisChip.title = 'Rotate outer-rim knob or press Z/X to align symmetry axes';
      this.elements.targetChips.appendChild(axisChip);
    }
  }

  /**
   * Update symmetry button label (e.g. "Sym 6×").
   * @param {number} order
   */
  setSymmetryOrder(order) {
    if (this.elements.btnSymmetry) {
      this.elements.btnSymmetry.textContent = `Sym ${order}×`;
    }
  }

  /**
   * Sync ambient light toggle button state.
   * @param {boolean} enabled
   */
  setLightEnabled(enabled) {
    if (this.elements.btnShimmer) {
      this.elements.btnShimmer.setAttribute('aria-pressed', String(enabled));
    }
    if (this.elements.btnSettingsLight) {
      this.elements.btnSettingsLight.textContent = enabled ? 'On' : 'Off';
      this.elements.btnSettingsLight.setAttribute('aria-pressed', String(enabled));
    }
  }

  /**
   * Sync visibility of the collapsible diagnostics panel.
   * @param {boolean} open
   */
  setInfoOpen(open) {
    this.infoOpen = open;
    if (this.elements.infoPanel) {
      this.elements.infoPanel.hidden = !open;
    }
    if (this.elements.btnInfo) {
      this.elements.btnInfo.setAttribute('aria-expanded', String(open));
    }
  }

  /**
   * Update the concise guided step / level hint banner cleanly when text changes.
   * @param {string} text
   */
  setGuideHint(text) {
    if (!this.elements.guidePill || text === this.lastGuideText) return;
    this.lastGuideText = text;
    this.elements.guidePill.textContent = text;
    this.elements.guidePill.hidden = !text;
  }

  /**
   * Update footer status line.
   * @param {string} text
   */
  setStatus(text) {
    if (this.elements.statusText) {
      this.elements.statusText.textContent = text;
    }
  }

  /**
   * Update live diagnostic values when the info panel is visible (throttled ~10 Hz).
   * @param {number} timestampMs
   * @param {Record<string, any>} state
   */
  update(timestampMs, state) {
    if (!this.infoOpen || timestampMs - this.lastHudRefresh < 100) return;
    this.lastHudRefresh = timestampMs;

    const { elements } = this;
    if (elements.infoMode) elements.infoMode.textContent = state.mode;
    if (elements.infoPuzzle) elements.infoPuzzle.textContent = state.puzzleLabel;
    if (elements.infoScore) elements.infoScore.textContent = `${state.score} pts`;
    if (elements.infoTargets) elements.infoTargets.textContent = state.targetsLocked;
    if (elements.infoAccuracy) elements.infoAccuracy.textContent = state.accuracy;
    if (elements.infoAxis) elements.infoAxis.textContent = state.axisLabel;
    if (elements.infoTide) elements.infoTide.textContent = state.tideLabel;
    if (elements.infoSymmetry) elements.infoSymmetry.textContent = `${state.symmetryOrder}-fold`;
    if (elements.infoShard) elements.infoShard.textContent = state.selectedShard;
    if (elements.infoSpeed) elements.infoSpeed.textContent = `${state.shardSpeed.toFixed(2)} R/s`;
    if (elements.infoLastHit) elements.infoLastHit.textContent = state.lastHit;
    if (elements.infoCollisions) elements.infoCollisions.textContent = String(state.collisionCount);
    if (elements.infoRatio) elements.infoRatio.textContent = state.detectedRatio;
    if (elements.infoDivided) elements.infoDivided.textContent = `${state.dividedStrings} / ${state.totalStrings}`;
    if (elements.infoStrings) {
      elements.infoStrings.textContent = `${state.activeStrings} / ${state.totalStrings} active`;
    }
    if (elements.infoViewport) {
      elements.infoViewport.textContent = `${Math.round(state.width)}×${Math.round(state.height)}`;
    }
    if (elements.infoDpr) elements.infoDpr.textContent = `${state.dpr.toFixed(2)}×`;
    if (elements.infoFps) elements.infoFps.textContent = state.fps > 0 ? `${Math.round(state.fps)} fps` : '—';

    const { pointer, activeKeys } = state.input;
    if (elements.infoPointer) {
      elements.infoPointer.textContent = pointer.inside
        ? `${Math.round(pointer.x)}, ${Math.round(pointer.y)}`
        : 'Outside';
    }
    if (elements.infoPolar) {
      elements.infoPolar.textContent = pointer.inside
        ? `${pointer.radiusNormalized.toFixed(2)}R, ${Math.round(pointer.angleDegrees)}°`
        : '—';
    }
    if (elements.infoKeys) {
      elements.infoKeys.textContent = activeKeys.length > 0
        ? activeKeys.slice(0, 3).map((code) => code.replace(/^Key|^Digit|^Arrow/, '')).join(', ')
        : 'None';
    }
  }

  destroy() {
    this.elements.btnNext?.removeEventListener('click', this.handleNextClick);
    this.elements.btnMenuPlay?.removeEventListener('click', this.handleMenuPlayClick);
    this.elements.btnMenuLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnMenuHowTo?.removeEventListener('click', this.handleOpenHowToClick);
    this.elements.btnMenuSettings?.removeEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnHowToPlay?.removeEventListener('click', this.handleMenuPlayClick);
    this.elements.btnHowToLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnHowToBack?.removeEventListener('click', this.handleCloseHowToClick);
    this.elements.btnSettingsMute?.removeEventListener('click', this.handleMuteClick);
    this.elements.sliderSettingsMusic?.removeEventListener('input', this.handleMusicInput);
    this.elements.sliderSettingsSfx?.removeEventListener('input', this.handleSfxInput);
    this.elements.btnSettingsFullscreen?.removeEventListener('click', this.handleFullscreenClick);
    this.elements.btnSettingsLight?.removeEventListener('click', this.handleLightClick);
    this.elements.btnSettingsMotion?.removeEventListener('click', this.handleMotionClick);
    this.elements.selectSettingsSymmetry?.removeEventListener('change', this.handleSymmetrySelect);
    this.elements.btnSettingsGuides?.removeEventListener('click', this.handleGuidesClick);
    this.elements.btnSettingsBadges?.removeEventListener('click', this.handleBadgesClick);
    this.elements.btnSettingsTideAssist?.removeEventListener('click', this.handleTideAssistClick);
    this.elements.btnSettingsResetDefaults?.removeEventListener('click', this.handleResetDefaultsClick);
    this.elements.btnSettingsResetProgress?.removeEventListener('click', this.handleResetProgressClick);
    this.elements.btnSettingsBack?.removeEventListener('click', this.handleCloseSettingsClick);
    this.elements.btnVictoryNext?.removeEventListener('click', this.handleNextClick);
    this.elements.btnVictoryRetry?.removeEventListener('click', this.handleResetClick);
    this.elements.btnVictoryLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnVictoryMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnFailureRetry?.removeEventListener('click', this.handleResetClick);
    this.elements.btnFailureLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnFailureMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnLevelsClose?.removeEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsContinue?.removeEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsStart1?.removeEventListener('click', this.handleStartLevel1Click);
    this.elements.btnLevelsMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnPauseLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnPauseHowTo?.removeEventListener('click', this.handleOpenHowToClick);
    this.elements.btnPauseSettings?.removeEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnPauseMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnTide?.removeEventListener('click', this.handleTideClick);
    this.elements.btnPause?.removeEventListener('click', this.handlePauseClick);
    this.elements.btnReset?.removeEventListener('click', this.handleResetClick);
    this.elements.btnSymmetry?.removeEventListener('click', this.handleSymmetryClick);
    this.elements.btnMute?.removeEventListener('click', this.handleMuteClick);
    this.elements.sliderMusic?.removeEventListener('input', this.handleMusicInput);
    this.elements.sliderSfx?.removeEventListener('input', this.handleSfxInput);
    this.elements.btnShimmer?.removeEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.removeEventListener('click', this.handleInfoClick);
    this.elements.btnResume?.removeEventListener('click', this.handlePauseClick);
    this.elements.btnPauseRestart?.removeEventListener('click', this.handleResetClick);
  }
}


  return { formatTimer, UIManager };
  });

  __define('js/core/game.js', function (__require) {
/**
 * Core game / scene controller module for Kaleido Monochord.
 * Coordinates state, lifecycle hooks, keyboard/mouse interactions, and rendering
 * across the stained glass rose window, monochord strings, and symmetry shards.
 */
const { APP_CONFIG, AXIS_CONFIG, INTERACTION_CONFIG } = __require('js/config.js');
const { AssetManager } = __require('js/assets/assets.js');
const { PhysicsWorld, clamp, getChordHalfSpan } = __require('js/physics/physics.js');
const { InputManager } = __require('js/input/input.js');
const { UIManager } = __require('js/ui/ui.js');
const { RoseWindowRenderer } = __require('js/render/roseWindow.js');
const { SceneRenderer } = __require('js/render/sceneRenderer.js');
const { PuzzleEngine, evaluateLevelOutcome } = __require('js/core/puzzle.js');
const { AudioManager } = __require('js/audio/audio.js');
const { SettingsManager } = __require('js/core/settings.js');
/**
 * Valid high-level application modes.
 * @enum {string}
 */
const GAME_MODES = Object.freeze({
  BOOTING: 'Booting',
  MENU: 'Menu',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  LEVEL_SELECT: 'Levels',
  VICTORY: 'Victory',
  FAILURE: 'Failed',
});
class KaleidoGame {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas rendering context.');
    }
    this.ctx = context;

    this.mode = GAME_MODES.BOOTING;
    this.menuOpen = true;
    this.howtoOpen = false;
    this.howtoReturnScreen = 'menu';
    this.settingsOpen = false;
    this.settingsReturnScreen = 'menu';
    this.levelsReturnScreen = 'menu';
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    /** @type {'none' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'} */
    this.outcome = 'none';
    this.levelTimerSeconds = 0;
    this.lightEnabled = true;
    this.infoOpen = false;
    this.dpr = 1;
    this.width = 1;
    this.height = 1;

    this.running = false;
    this.rafId = 0;
    this.lastTimestamp = 0;
    this.fpsSmoothed = 0;

    // Interactive pointer state
    this.draggedShardIndex = -1;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    /** @type {string | null} */
    this.draggedStringId = null;
    this.lastStatusText = '';
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.needsStaticRedraw = true;

    this.reducedMotionMedia =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    this.reducedMotion = Boolean(this.reducedMotionMedia?.matches);

    // Core subsystems
    this.assets = new AssetManager();
    this.settings = new SettingsManager();
    this.audio = new AudioManager();
    this.physics = new PhysicsWorld();

    // Hydrate saved settings into runtime state on startup
    const saved = this.settings.getAll();
    this.lightEnabled = saved.ambientLight;
    this.audio.setMuted(saved.muted);
    this.audio.setMusicVolume(saved.musicVolume);
    this.audio.setSfxVolume(saved.sfxVolume);
    this.physics.symmetryOrder = saved.symmetryOrder;
    this.osReducedMotion = this.reducedMotion;
    this.reducedMotion = this.osReducedMotion || saved.reducedMotion;
    this.puzzle = new PuzzleEngine();
    this.roseRenderer = new RoseWindowRenderer(this.assets);
    this.sceneRenderer = new SceneRenderer();
    this.input = new InputManager(this.canvas, {
      onAction: (action) => this.handleAction(action),
      onPointerDown: (pointer) => this.handlePointerDown(pointer),
      onPointerMove: (pointer) => this.handlePointerMove(pointer),
      onPointerUp: () => this.handlePointerUp(),
      onWheel: (deltaY, _pointer, shiftKey) => this.handleWheel(deltaY, shiftKey),
      getBounds: () => this.physics.bounds,
    });
    this.ui = new UIManager({
      onToggleLight: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleLight(); },
      onToggleInfo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleInfo(); },
      onToggleMute: () => this.toggleMute(),
      onMusicVolume: (val) => {
        this.audio.unlock();
        this.audio.setMusicVolume(val);
        this.settings.set('musicVolume', this.audio.musicVolume);
        this.syncAudioUi();
      },
      onSfxVolume: (val) => {
        this.audio.unlock();
        this.audio.setSfxVolume(val);
        this.settings.set('sfxVolume', this.audio.sfxVolume);
        this.syncAudioUi();
      },
      onToggleFullscreen: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleFullscreen(); },
      onToggleReducedMotion: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleReducedMotion(); },
      onToggleGuides: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleSettingFlag('showGuides'); },
      onToggleBadges: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleSettingFlag('showRatioBadges'); },
      onToggleTideAssist: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleTideAssist(); },
      onChangeDefaultSymmetry: (order) => { this.audio.unlock(); this.audio.playButtonClick(); this.setDefaultSymmetry(order); },
      onResetSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetAllSettings(); },
      onMenuPlay: () => { this.audio.unlock(); this.audio.playButtonClick(); this.startPlayFromMenu(); },
      onReturnToMenu: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openMainMenu(); },
      onOpenHowTo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openHowTo(); },
      onCloseHowTo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeHowTo(); },
      onOpenSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openSettings(); },
      onCloseSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeSettings(); },
      onResetProgress: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetAllProgress(); },
      onTogglePause: () => { this.audio.unlock(); this.audio.playButtonClick(); this.togglePause(); },
      onOpenLevels: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openLevelSelect(); },
      onCloseLevels: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeLevelSelect(); },
      onSelectLevel: (idx) => { this.audio.unlock(); this.audio.playButtonClick(); this.selectLevel(idx); },
      onFlipTide: () => { this.audio.unlock(); this.flipTide(); },
      onCycleSymmetry: () => { this.audio.unlock(); this.audio.playButtonClick(); this.cycleSymmetry(); },
      onReset: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetScene(); },
      onRestartAll: () => { this.audio.unlock(); this.audio.playButtonClick(); this.restartCampaign(); },
      onNextPuzzle: () => { this.audio.unlock(); this.audio.playButtonClick(); this.advancePuzzle(); },
    });

    this.handleMotionChange = (event) => {
      this.osReducedMotion = Boolean(event.matches);
      this.reducedMotion = this.osReducedMotion || this.settings.getAll().reducedMotion;
    };
    this.reducedMotionMedia?.addEventListener?.('change', this.handleMotionChange);
    this.handleFullscreenChange = () => this.syncSettingsUi();
    document.addEventListener?.('fullscreenchange', this.handleFullscreenChange);
    this.handleOrientationResize = () => this.resize();
    window.addEventListener?.('orientationchange', this.handleOrientationResize);
  }

  /**
   * Load assets, initialize scene bounds, and enter Active mode.
   * @returns {Promise<void>}
   */
  applyLevelEnvironment() {
    const assistFactor = this.settings.getAll().tideAssist ? 0.5 : 1.0;
    this.physics.setAxisAngle(this.puzzle.getInitialAxisAngleRad());
    this.physics.setTideScale(this.puzzle.getTideScale() * assistFactor);
    this.physics.setTidePeriod(this.puzzle.getTidePeriodSeconds());
    this.physics.setMovingShardConfig(this.puzzle.getMovingShardConfig());
    this.roseRenderer.bake(this.physics.bounds, this.dpr, this.puzzle.getRoseLayout());
  }

  getTimerDisplaySeconds() {
    const limit = this.puzzle.getTimeLimitSeconds();
    if (limit === null) return this.levelTimerSeconds;
    return Math.max(0, limit - this.levelTimerSeconds);
  }

  isTimerUrgent() {
    const limit = this.puzzle.getTimeLimitSeconds();
    return limit !== null && !this.puzzle.levelSolved && this.getTimerDisplaySeconds() <= 10;
  }

  async init() {
    await this.assets.load();
    this.resize();
    this.applyLevelEnvironment();
    // Present the ornate stained glass rose window animated behind the Main Menu
    this.roseRenderer.bake(this.physics.bounds, this.dpr, 'ornate');
    this.menuOpen = true;
    this.mode = GAME_MODES.MENU;
    this.syncUiLabels();
    this.startLoop();
  }

  /**
   * Resize backing canvas buffer cleanly for responsive layout & DPR crispness.
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || window.innerWidth));
    const height = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, APP_CONFIG.maxDpr);

    this.width = width;
    this.height = height;
    this.dpr = dpr;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bounds = this.physics.setViewport(width, height);
    this.roseRenderer.bake(bounds, dpr);
    this.needsStaticRedraw = true;
  }

  /**
   * Handle named keyboard actions emitted by InputManager.
   * @param {string} action
   */
  handleAction(action) {
    this.audio.unlock();
    switch (action) {
      case 'toggleInfo':
        this.toggleInfo();
        break;
      case 'toggleMute':
        this.toggleMute();
        break;
      case 'togglePause':
        if (this.howtoOpen) {
          this.closeHowTo();
        } else if (this.settingsOpen) {
          this.closeSettings();
        } else if (this.levelSelectOpen) {
          this.closeLevelSelect();
        } else if (!this.menuOpen && this.outcome === 'none') {
          this.togglePause();
        }
        break;
      case 'toggleLevels':
        if (this.howtoOpen || this.settingsOpen) break;
        this.toggleLevelSelect();
        break;
      case 'toggleLight':
        this.toggleLight();
        break;
      case 'flipTide':
        if (!this.isInputBlocked()) this.flipTide();
        break;
      case 'cycleSymmetry':
        if (!this.isInputBlocked()) this.cycleSymmetry();
        break;
      case 'cycleShardNext':
        if (!this.isInputBlocked()) {
          this.physics.cycleSelectedShard(1);
          this.syncUiLabels();
        }
        break;
      case 'cycleShardPrev':
        if (!this.isInputBlocked()) {
          this.physics.cycleSelectedShard(-1);
          this.syncUiLabels();
        }
        break;
      case 'pluckActive':
        if (!this.isInputBlocked()) {
          const struck = this.physics.pluckNearestToSelectedShard();
          if (struck) this.audio.playStringPluck(struck.ratio, struck.divisionPoint, 0.9, 'whole');
        }
        break;
      case 'nextPuzzle':
        if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen) break;
        if (this.outcome === 'timeout' || this.outcome === 'shattered') {
          this.resetScene();
        } else if (!this.paused && this.puzzle.levelSolved) {
          this.advancePuzzle();
        }
        break;
      case 'resetView':
        if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen) break;
        this.resetScene();
        break;
      case 'pluck1':
      case 'pluck2':
      case 'pluck3':
      case 'pluck4':
      case 'pluck5':
      case 'pluck6': {
        if (!this.isInputBlocked()) {
          const index = Number(action.slice(-1)) - 1;
          const struck = this.physics.pluckString(index, 0.92, 0);
          if (struck) this.audio.playStringPluck(struck.ratio, struck.divisionPoint, 0.92, 'whole');
        }
        break;
      }
      default:
        break;
    }
  }

  /**
   * Pointer down: grab a symmetry shard if hit, otherwise grab/pluck a monochord string.
   * @param {import('../input/input.js').PointerState} pointer
   */
  isInputBlocked() {
    return this.menuOpen || this.howtoOpen || this.settingsOpen || this.paused || this.outcome !== 'none' || this.levelSelectOpen;
  }

  handlePointerDown(pointer) {
    this.audio.unlock();
    if (this.isInputBlocked() || !pointer.primaryDown) return;

    const touchScale = pointer.pointerType === 'touch' ? 1.48 : 1;

    // 1. Grab the outer-rim axis rotation handle first if clicked / tapped
    if (this.physics.hitTestAxisHandle(pointer.xRatio, pointer.yRatio, touchScale)) {
      this.physics.axisHandleDragging = true;
      this.audio.playShardGrab();
      this.updateCursor(pointer);
      return;
    }

    const shardIdx = this.physics.hitTestShard(pointer.xRatio, pointer.yRatio, touchScale);
    if (shardIdx !== -1) {
      this.draggedShardIndex = shardIdx;
      const shard = this.physics.shards[shardIdx];
      this.dragOffsetX = shard.xRatio - pointer.xRatio;
      this.dragOffsetY = shard.yRatio - pointer.yRatio;
      this.physics.beginShardDrag(
        shardIdx,
        pointer.xRatio + this.dragOffsetX,
        pointer.yRatio + this.dragOffsetY
      );
      this.audio.playShardGrab();
      this.updateCursor(pointer);
      this.syncUiLabels();
      return;
    }

    const hitString = this.physics.hitTestString(pointer.xRatio, pointer.yRatio, touchScale);
    if (hitString) {
      this.draggedStringId = hitString.id;
      const { xHalfRatio } = getChordHalfSpan(hitString.yRatio);
      const normX = xHalfRatio > 0 ? clamp(pointer.xRatio / xHalfRatio, -0.92, 0.92) : 0;
      const pluckT = (normX + 1) * 0.5;
      hitString.dragPosT = pluckT;
      this.physics.pluckString(hitString.id, 0.85, normX);
      const seg = hitString.divisionPoint !== null
        ? (pluckT < hitString.divisionPoint ? 'left' : 'right')
        : 'whole';
      this.audio.playStringPluck(hitString.ratio, hitString.divisionPoint, 0.85, seg);
      hitString.dragOffsetY = clamp(
        pointer.yRatio - hitString.yRatio,
        -INTERACTION_CONFIG.stringMaxAmplitudeRatio,
        INTERACTION_CONFIG.stringMaxAmplitudeRatio
      );
      this.updateCursor(pointer);
    }
  }

  /**
   * Pointer move: drag active shard, bow active string, or strum across strings.
   * @param {import('../input/input.js').PointerState} pointer
   */
  handlePointerMove(pointer) {
    if (this.isInputBlocked()) return;
    if (this.physics.axisHandleDragging) {
      const angle = Math.atan2(pointer.yRatio, pointer.xRatio) + Math.PI / 2;
      this.physics.setAxisAngle(angle);
      this.updateCursor(pointer);
      return;
    }

    if (this.draggedShardIndex !== -1) {
      this.physics.setShardDragTarget(
        this.draggedShardIndex,
        pointer.xRatio + this.dragOffsetX,
        pointer.yRatio + this.dragOffsetY
      );
      this.updateCursor(pointer);
      return;
    }

    if (this.draggedStringId) {
      const str = this.physics.strings.find((s) => s.id === this.draggedStringId);
      if (str) {
        const { xHalfRatio } = getChordHalfSpan(str.yRatio);
        const normX = xHalfRatio > 0 ? clamp(pointer.xRatio / xHalfRatio, -0.92, 0.92) : 0;
        str.dragPosT = (normX + 1) * 0.5;
        const delta = pointer.yRatio - str.yRatio;
        const maxPull = INTERACTION_CONFIG.stringMaxAmplitudeRatio * 1.15;
        if (Math.abs(delta) > maxPull * 1.45) {
          this.physics.pluckString(str.id, 1.0, normX);
          this.draggedStringId = null;
        } else {
          str.dragOffsetY = clamp(delta, -maxPull, maxPull);
        }
      }
      this.updateCursor(pointer);
      return;
    }

    // Gentle strum when dragging mouse across strings outside a shard
    if (pointer.primaryDown && pointer.inside) {
      for (const str of this.physics.strings) {
        const crossedUp = pointer.prevYRatio > str.yRatio && pointer.yRatio <= str.yRatio;
        const crossedDown = pointer.prevYRatio < str.yRatio && pointer.yRatio >= str.yRatio;
        if (crossedUp || crossedDown) {
          const { xHalfRatio } = getChordHalfSpan(str.yRatio);
          if (Math.abs(pointer.xRatio) <= xHalfRatio) {
            const normX = xHalfRatio > 0 ? pointer.xRatio / xHalfRatio : 0;
            this.physics.pluckString(str.id, 0.85, normX);
          }
        }
      }
    }

    this.physics.updateHover(pointer.xRatio, pointer.yRatio, pointer.inside);
    this.updateCursor(pointer);
  }

  /**
   * Pointer up: drop any dragged shard or release any bowed monochord string.
   */
  handlePointerUp() {
    if (this.physics.axisHandleDragging) {
      this.physics.axisHandleDragging = false;
    }

    if (this.draggedShardIndex !== -1) {
      this.physics.endShardDrag(this.draggedShardIndex);
      this.draggedShardIndex = -1;
      this.audio.playShardDrop();
    }

    if (this.draggedStringId) {
      const str = this.physics.strings.find((s) => s.id === this.draggedStringId);
      if (str && Math.abs(str.dragOffsetY) > 0.002) {
        const strength = clamp(
          Math.abs(str.dragOffsetY) / INTERACTION_CONFIG.stringMaxAmplitudeRatio,
          0.35,
          1.15
        );
        this.physics.pluckString(str.id, strength, str.pluckPointX);
      } else if (str) {
        str.dragOffsetY = 0;
      }
      this.draggedStringId = null;
    }

    this.updateCursor(this.input.pointer);
  }

  /**
   * Mouse wheel rotates the selected shard; Shift+Wheel rotates symmetry axes.
   * @param {number} deltaY
   * @param {boolean} [shiftKey]
   */
  handleWheel(deltaY, shiftKey = false) {
    if (this.isInputBlocked() || deltaY === 0) return;
    const dir = deltaY > 0 ? 1 : -1;
    if (shiftKey) {
      this.physics.rotateAxesBy(dir * AXIS_CONFIG.wheelRotateStep);
    } else {
      this.physics.rotateSelectedShard(dir * INTERACTION_CONFIG.shardRotationWheelStep);
    }
  }

  /**
   * Update cursor hint to communicate axis rotation, shard grabbing, and string plucking.
   * @param {import('../input/input.js').PointerState} pointer
   */
  updateCursor(pointer) {
    if (this.physics.axisHandleDragging || this.draggedShardIndex !== -1) {
      this.canvas.style.cursor = 'grabbing';
      return;
    }
    if (this.draggedStringId) {
      this.canvas.style.cursor = 'ns-resize';
      return;
    }
    if (pointer.inside) {
      if (this.physics.axisHandleHovered || this.physics.shards.some((s) => s.hovered)) {
        this.canvas.style.cursor = 'grab';
        return;
      }
      if (this.physics.strings.some((s) => s.hovered)) {
        this.canvas.style.cursor = 'pointer';
        return;
      }
    }
    this.canvas.style.cursor = 'crosshair';
  }

  toggleLight() {
    this.lightEnabled = !this.lightEnabled;
    this.settings.set('ambientLight', this.lightEnabled);
    this.syncUiLabels();
  }

  toggleMute() {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    this.settings.set('muted', muted);
    this.syncAudioUi();
  }

  toggleReducedMotion() {
    const next = !this.settings.getAll().reducedMotion;
    this.settings.set('reducedMotion', next);
    this.reducedMotion = this.osReducedMotion || next;
    this.syncSettingsUi();
  }

  toggleSettingFlag(key) {
    const cur = this.settings.getAll()[key];
    this.settings.set(key, !cur);
    this.syncUiLabels();
  }

  toggleTideAssist() {
    const next = !this.settings.getAll().tideAssist;
    this.settings.set('tideAssist', next);
    const assistFactor = next ? 0.5 : 1.0;
    this.physics.setTideScale(this.puzzle.getTideScale() * assistFactor);
    this.syncUiLabels();
  }

  setDefaultSymmetry(order) {
    this.settings.set('symmetryOrder', order);
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.physics.updateShardAxisValidity();
    this.syncUiLabels();
  }

  toggleFullscreen() {
    const el = document.documentElement;
    if (typeof document.fullscreenElement === 'undefined' || !el?.requestFullscreen) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  }

  resetAllSettings() {
    const defaults = this.settings.resetDefaults();
    this.lightEnabled = defaults.ambientLight;
    this.reducedMotion = this.osReducedMotion || defaults.reducedMotion;
    this.audio.setMuted(defaults.muted);
    this.audio.setMusicVolume(defaults.musicVolume);
    this.audio.setSfxVolume(defaults.sfxVolume);
    this.physics.symmetryOrder = defaults.symmetryOrder;
    this.physics.setTideScale(this.puzzle.getTideScale());
    this.physics.updateShardAxisValidity();
    this.syncUiLabels();
  }

  syncSettingsUi() {
    const s = this.settings.getAll();
    const fullscreenSupported = Boolean(document.documentElement?.requestFullscreen);
    const isFullscreen = Boolean(document.fullscreenElement);
    this.ui.setSettingsState({
      ambientLight: s.ambientLight,
      reducedMotion: s.reducedMotion,
      symmetryOrder: s.symmetryOrder,
      showGuides: s.showGuides,
      showRatioBadges: s.showRatioBadges,
      tideAssist: s.tideAssist,
      isFullscreen,
      fullscreenSupported,
    });
  }

  syncAudioUi() {
    this.ui.setAudioState({
      muted: this.audio.muted,
      musicVolume: this.audio.musicVolume,
      sfxVolume: this.audio.sfxVolume,
      status: this.audio.getStatus(),
    });
  }

  toggleInfo() {
    this.infoOpen = !this.infoOpen;
    this.ui.setInfoOpen(this.infoOpen);
  }

  cycleSymmetry() {
    this.physics.cycleSymmetryOrder();
    this.syncUiLabels();
  }

  flipTide() {
    const next = this.physics.flipTide();
    this.audio.playTideFlip(next);
    this.syncUiLabels();
  }

  openMainMenu() {
    this.menuOpen = true;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.mode = GAME_MODES.MENU;
    this.handlePointerUp();
    this.physics.setKeyboardMoveVector(0, 0);
    this.physics.setAxisRotateInput(0);
    this.roseRenderer.bake(this.physics.bounds, this.dpr, 'ornate');
    this.syncUiLabels();
  }

  startPlayFromMenu() {
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  openHowTo() {
    this.howtoReturnScreen = this.menuOpen ? 'menu' : (this.paused ? 'paused' : 'active');
    this.howtoOpen = true;
    this.settingsOpen = false;
    this.syncUiLabels();
  }

  closeHowTo() {
    this.howtoOpen = false;
    if (this.howtoReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.howtoReturnScreen === 'paused') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  openSettings() {
    this.settingsReturnScreen = this.menuOpen ? 'menu' : (this.paused ? 'paused' : 'active');
    this.settingsOpen = true;
    this.howtoOpen = false;
    this.syncUiLabels();
  }

  closeSettings() {
    this.settingsOpen = false;
    if (this.settingsReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.settingsReturnScreen === 'paused') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  resetAllProgress() {
    this.puzzle.resetProgress();
    this.levelTimerSeconds = 0;
    this.outcome = 'none';
    this.timedOut = false;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  openLevelSelect() {
    this.levelsReturnScreen = this.menuOpen
      ? 'menu'
      : this.paused
        ? 'paused'
        : this.outcome === 'victory' || this.outcome === 'grand_victory'
          ? 'victory'
          : this.outcome === 'timeout' || this.outcome === 'shattered'
            ? 'failure'
            : 'active';
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = true;
    this.paused = false;
    this.mode = GAME_MODES.LEVEL_SELECT;
    this.handlePointerUp();
    this.physics.setKeyboardMoveVector(0, 0);
    this.physics.setAxisRotateInput(0);
    this.syncUiLabels();
  }

  closeLevelSelect() {
    this.levelSelectOpen = false;
    if (this.levelsReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.levelsReturnScreen === 'paused' && this.outcome === 'none') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else if (this.outcome === 'victory' || this.outcome === 'grand_victory') {
      this.mode = GAME_MODES.VICTORY;
    } else if (this.outcome === 'timeout' || this.outcome === 'shattered') {
      this.mode = GAME_MODES.FAILURE;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  toggleLevelSelect() {
    if (this.levelSelectOpen) this.closeLevelSelect();
    else this.openLevelSelect();
  }

  selectLevel(index) {
    if (!this.puzzle.selectLevel(index)) return false;
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.resetEntities();
    this.applyLevelEnvironment();
    this.syncUiLabels();
    return true;
  }

  togglePause() {
    if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.outcome !== 'none' || this.levelSelectOpen) return;
    this.paused = !this.paused;
    this.mode = this.paused ? GAME_MODES.PAUSED : GAME_MODES.ACTIVE;
    if (this.paused) {
      this.handlePointerUp();
      this.physics.setKeyboardMoveVector(0, 0);
      this.physics.setAxisRotateInput(0);
    }
    this.syncUiLabels();
  }

  resetScene() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    // Always retry the current level (Replay Campaign handles restarting from Level 1)
    this.puzzle.allComplete = false;
    this.puzzle.resetCurrentLevel();
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  restartCampaign() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.puzzle.restartAll();
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  advancePuzzle() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    if (this.puzzle.allComplete) {
      this.puzzle.restartAll();
      this.physics.reset();
      this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    } else {
      this.puzzle.nextLevel();
      this.physics.resetEntities();
    }
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  computeProgressRatio() {
    const totalGoals = this.puzzle.targets.length + 1; // targets + symmetry axis
    if (totalGoals <= 0) return 0;
    let done = this.puzzle.axisChallenge.isAligned ? 1 : 0;
    for (const target of this.puzzle.targets) {
      done += target.locked ? 1 : target.lockProgress * 0.85;
    }
    return Math.min(1, Math.max(0, done / totalGoals));
  }

  syncUiLabels() {
    const selected = this.physics.getSelectedShard();
    const level = this.puzzle.getCurrentLevel();
    const progressPct = Math.round(this.computeProgressRatio() * 100);
    this.ui.setLightEnabled(this.lightEnabled);
    this.ui.setInfoOpen(this.infoOpen);
    this.syncAudioUi();
    this.syncSettingsUi();
    this.audio.setDucked(this.paused || this.levelSelectOpen);
    this.ui.setScreenVisibility({
      showMenu: this.menuOpen && !this.howtoOpen && !this.settingsOpen && !this.levelSelectOpen,
      showHowTo: this.howtoOpen,
      showSettings: this.settingsOpen,
    });
    this.ui.setMenuProgress(
      this.puzzle.getCompletedCount(),
      this.puzzle.getLevelCount(),
      this.puzzle.getTotalStars(),
      this.puzzle.getMaxTotalStars(),
      this.puzzle.getTotalBestScore()
    );
    this.ui.setLevelSelectOpen(
      this.levelSelectOpen,
      this.puzzle.getLevelSummaryList(),
      this.puzzle.getUnlockedCount(),
      {
        totalStars: this.puzzle.getTotalStars(),
        maxTotalStars: this.puzzle.getMaxTotalStars(),
        totalBestScore: this.puzzle.getTotalBestScore(),
      }
    );
    this.ui.setIntegrity(this.physics.hazardHitCount, this.puzzle.getMaxHazardHits());
    const hideOverlays = this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen;
    const summary = this.puzzle.lastCompletionSummary;
    this.ui.setOutcomeScreen(hideOverlays ? 'none' : this.outcome, {
      levelLabel: `Level ${this.puzzle.levelIndex + 1} · ${level.name}`,
      timerSeconds: this.levelTimerSeconds,
      accuracyPct: summary ? summary.accuracyPct : Math.round(this.puzzle.getAverageAccuracy() * 100),
      score: summary ? summary.runScore : this.puzzle.score,
      bestScore: this.puzzle.bestScores[this.puzzle.levelIndex] ?? 0,
      progressPct,
      lockedText: `${this.puzzle.getLockedCount()} / ${this.puzzle.targets.length}`,
      stars: summary ? summary.stars : 0,
      accuracyBonus: summary ? summary.accuracyBonus : 0,
      timeBonus: summary ? summary.timeBonus : 0,
      isNewBestScore: summary ? summary.isNewBestScore : false,
    });
    this.ui.setPaused(!hideOverlays && this.outcome === 'none' && this.paused, {
      mode: 'pause',
      levelLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
      timerSeconds: this.getTimerDisplaySeconds(),
      progressPct,
      score: this.puzzle.score,
      tideState: this.physics.tideState,
      tideStrength: this.physics.tideStrength,
    });
    this.ui.setSymmetryOrder(this.physics.symmetryOrder);
    this.ui.setTideState(this.physics.tideState, this.physics.tideStrength);
    this.ui.setPuzzleHeader({
      index: this.puzzle.levelIndex + 1,
      total: this.puzzle.getLevelCount(),
      name: level.name,
      score: this.puzzle.score,
      timerSeconds: this.getTimerDisplaySeconds(),
      timerUrgent: this.isTimerUrgent(),
      progressPct,
      targets: this.puzzle.targets,
      axisChallenge: this.puzzle.axisChallenge,
      solved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
    });
    this.ui.setGuideHint(this.puzzle.getGuidedHint().text);
    const shardName = selected ? selected.name : 'None';
    const nextStatus = this.timedOut
      ? 'Time Up · Press R or Try Again'
      : this.paused
        ? 'Paused · Press P or Resume'
        : `${shardName} · ${level.name}`;
    this.lastStatusText = nextStatus;
    this.ui.setStatus(nextStatus);
    this.needsStaticRedraw = true;
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();

    const tick = (timestamp) => {
      if (!this.running) return;

      const rawDt = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
      this.lastTimestamp = timestamp;

      if (rawDt > 0) {
        const instantFps = 1 / rawDt;
        this.fpsSmoothed = this.fpsSmoothed === 0
          ? instantFps
          : this.fpsSmoothed * 0.9 + instantFps * 0.1;
      }

      this.update(rawDt, timestamp);
      // Skip redundant 60fps canvas redraws while paused or viewing static Level Select modal (saves mobile GPU/battery)
      const isIdleModal = (this.paused || this.levelSelectOpen) && !this.needsStaticRedraw;
      if (!isIdleModal) {
        this.render();
        this.needsStaticRedraw = false;
      }
      this.input.endFrame();

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  /**
   * Per-frame logic update: applies continuous keyboard movement, steps physics, refreshes HUD.
   * @param {number} dtSeconds
   * @param {number} timestampMs
   */
  update(dtSeconds, timestampMs) {
    const clampedDt = clamp(dtSeconds, 0, APP_CONFIG.maxFrameDeltaSeconds);

    // While on Main Menu, gently animate the stained-glass backdrop clock without advancing puzzle timer
    if (this.menuOpen || this.howtoOpen || this.settingsOpen) {
      this.physics.elapsed += clampedDt;
      this.physics.updateTideState(clampedDt);
      return;
    }

    // When level select, paused, or finished (victory/failure), freeze simulation & timer
    if (this.levelSelectOpen || this.outcome === 'timeout' || this.outcome === 'shattered') return;
    if (this.paused) {
      const level = this.puzzle.getCurrentLevel();
      const progressPct = Math.round(this.computeProgressRatio() * 100);
      this.ui.setPaused(true, {
        mode: 'pause',
        levelLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
        timerSeconds: this.getTimerDisplaySeconds(),
        progressPct,
        score: this.puzzle.score,
        tideState: this.physics.tideState,
        tideStrength: this.physics.tideStrength,
      });
      return;
    }

    // Advance puzzle timer while actively playing
    if (!this.puzzle.levelSolved) {
      this.levelTimerSeconds += clampedDt;
    }

    // Apply smooth velocity-based keyboard movement & axis rotation vectors
    if (this.draggedShardIndex === -1 && !this.physics.axisHandleDragging) {
      const move = this.input.getMoveVector();
      this.physics.setKeyboardMoveVector(move.x, move.y);
      this.physics.setAxisRotateInput(this.input.getAxisRotateInput());
    } else {
      this.physics.setKeyboardMoveVector(0, 0);
      this.physics.setAxisRotateInput(0);
    }

    // Gentle pre-lock axis drift on Broken Axis while user is not actively rotating it
    const driftRate = this.puzzle.getAxisDriftRate();
    if (
      driftRate > 0 &&
      !this.puzzle.axisChallenge.isAligned &&
      !this.puzzle.levelSolved &&
      !this.physics.axisHandleDragging &&
      this.input.getAxisRotateInput() === 0
    ) {
      const dir = this.puzzle.axisChallenge.errorDeg >= 0 ? 1 : -1;
      this.physics.rotateAxesBy(dir * driftRate * clampedDt);
    }

    this.physics.step(clampedDt);

    // Advance exact ratio & symmetry axis puzzle evaluation with live run context for scoring & stars
    const puzzleEvents = this.puzzle.update(
      this.physics.strings,
      clampedDt,
      {
        axisAngle: this.physics.axisAngle,
        symmetryOrder: this.physics.symmetryOrder,
      },
      {
        elapsedSeconds: this.levelTimerSeconds,
        hazardHits: this.physics.hazardHitCount,
      }
    );

    // Play rate-limited sound effects for shard movement & collisions
    const movingShard = this.physics.getSelectedShard();
    if (movingShard?.isMoving) {
      this.audio.playShardSlide(clamp(movingShard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1));
    }
    if (this.physics.hazardHitCount > this.lastHazardSeen) {
      this.lastHazardSeen = this.physics.hazardHitCount;
      this.audio.playHazardHit();
    } else if (this.physics.collisionCount > this.lastCollisionSeen) {
      const latest = this.physics.recentCollisions[this.physics.recentCollisions.length - 1];
      this.lastCollisionSeen = this.physics.collisionCount;
      if (latest?.kind === 'boundary') {
        this.audio.playRimBump(latest.impactSpeed);
      } else if (latest?.kind === 'string') {
        const s = this.physics.strings.find((st) => st.id === latest.stringId);
        if (s) this.audio.playStringPluck(s.ratio, s.divisionPoint, clamp(latest.impactSpeed, 0.3, 0.9), 'whole');
      }
    }

    if (puzzleEvents.axisJustAligned) {
      this.audio.playAxisAlign();
      this.physics.ripples.push({
        kind: 'ratio',
        xRatio: 0,
        yRatio: 0,
        angleRadians: 0,
        colorKey: 'emerald',
        age: 0,
        duration: 1.0,
        strength: 1.15,
        mirrored: false,
      });
    }
    for (const { target, isPerfect } of puzzleEvents.lockedTargets) {
      this.audio.playRatioLock(isPerfect);
      const str = this.physics.strings.find((s) => s.id === target.stringId);
      if (str) {
        const { xHalfRatio } = getChordHalfSpan(str.yRatio);
        const normX = target.targetP * 2 - 1;
        this.physics.pluckString(str.id, isPerfect ? 1.1 : 0.95, normX, { bothSegments: true });
        this.physics.ripples.push({
          kind: 'ratio',
          xRatio: -xHalfRatio + target.targetP * (2 * xHalfRatio),
          yRatio: str.yRatio,
          angleRadians: 0,
          colorKey: 'emerald',
          age: 0,
          duration: 0.9,
          strength: isPerfect ? 1.25 : 1.0,
          mirrored: true,
        });
      }
    }

    if (puzzleEvents.levelJustSolved) {
      // Celebratory harmonic cascade across all 6 monochord strings
      this.physics.strings.forEach((s, idx) => {
        this.physics.pluckString(s.id, 0.85 + (idx % 2) * 0.12, 0, { bothSegments: s.divisionPoint !== null });
      });
      this.physics.ripples.push({
        kind: 'ratio',
        xRatio: 0,
        yRatio: 0,
        angleRadians: 0,
        colorKey: 'emerald',
        age: 0,
        duration: 1.35,
        strength: 1.4,
        mirrored: false,
      });
    }

    // Evaluate explicit win / lose outcome cleanly every frame
    const nextOutcome = evaluateLevelOutcome({
      levelSolved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
      timeLimitSeconds: this.puzzle.getTimeLimitSeconds(),
      elapsedSeconds: this.levelTimerSeconds,
      hazardHits: this.physics.hazardHitCount,
      maxHazardHits: this.puzzle.getMaxHazardHits(),
    });

    if (nextOutcome !== 'playing' && this.outcome === 'none') {
      this.outcome = nextOutcome;
      if (nextOutcome === 'timeout' || nextOutcome === 'shattered') {
        this.timedOut = nextOutcome === 'timeout';
        this.mode = GAME_MODES.FAILURE;
        this.audio.playFailure();
        this.handlePointerUp();
        this.physics.setKeyboardMoveVector(0, 0);
        this.physics.setAxisRotateInput(0);
      } else {
        this.mode = GAME_MODES.VICTORY;
        this.audio.playVictory(nextOutcome === 'grand_victory');
      }
      this.syncUiLabels();
    }

    this.ui.setIntegrity(this.physics.hazardHitCount, this.puzzle.getMaxHazardHits());

    const level = this.puzzle.getCurrentLevel();
    const progressPct = Math.round(this.computeProgressRatio() * 100);
    this.ui.setPuzzleHeader({
      index: this.puzzle.levelIndex + 1,
      total: this.puzzle.getLevelCount(),
      name: level.name,
      score: this.puzzle.score,
      timerSeconds: this.getTimerDisplaySeconds(),
      timerUrgent: this.isTimerUrgent(),
      progressPct,
      targets: this.puzzle.targets,
      axisChallenge: this.puzzle.axisChallenge,
      solved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
    });

    const selected = this.physics.getSelectedShard();
    const dividedStr = selected?.dividingStringId
      ? this.physics.strings.find((s) => s.id === selected.dividingStringId)
      : this.physics.strings.find((s) => s.divisionPoint !== null);
    const activeRatio = dividedStr?.detectedRatio ?? null;
    const recentHit =
      this.physics.elapsed - this.physics.lastCollisionTimestamp < INTERACTION_CONFIG.feedbackHoldSeconds;

    let statusText;
    if (this.puzzle.lastRewardTimer > 0 && this.puzzle.lastRewardMessage) {
      statusText = this.puzzle.levelSolved
        ? `${this.puzzle.lastRewardMessage} · Press Enter`
        : this.puzzle.lastRewardMessage;
    } else if (this.puzzle.levelSolved) {
      statusText = this.puzzle.allComplete
        ? 'All puzzles solved · Click Replay'
        : 'Solved! Click Next or press Enter';
    } else if (dividedStr && activeRatio?.isExact) {
      statusText = `Exact ${activeRatio.segRatio} · ${activeRatio.interval} (${activeRatio.pitchRatio})`;
    } else if (recentHit) {
      statusText = `Hit · ${this.physics.lastCollisionLabel}`;
    } else if (dividedStr && activeRatio) {
      statusText = `Dividing ${dividedStr.label} · ${activeRatio.segRatio}`;
    } else if (selected?.isMoving) {
      statusText = `Moving ${selected.name} · ${this.physics.symmetryOrder}×`;
    } else {
      statusText = `${selected ? selected.name : 'None'} · ${level.name}`;
    }

    if (statusText !== this.lastStatusText) {
      this.lastStatusText = statusText;
      this.ui.setStatus(statusText);
    }

    this.ui.setTideState(this.physics.tideState, this.physics.tideStrength);
    this.ui.setGuideHint(this.puzzle.getGuidedHint().text);

    const tidePct = Math.round(Math.abs(this.physics.tideStrength) * 100);
    const tideLabel = this.physics.tideState === 'flood'
      ? `Flood → ${tidePct}%`
      : this.physics.tideState === 'ebb'
        ? `← Ebb ${tidePct}%`
        : 'Slack';

    const axisLabel = this.puzzle.axisChallenge.isAligned
      ? 'Aligned'
      : `${this.puzzle.axisChallenge.errorDeg > 0 ? '+' : ''}${Math.round(this.puzzle.axisChallenge.errorDeg)}°`;

    this.ui.update(timestampMs, {
      mode: this.mode,
      width: this.width,
      height: this.height,
      dpr: this.dpr,
      fps: this.fpsSmoothed,
      puzzleLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
      score: this.puzzle.score,
      targetsLocked: `${this.puzzle.getLockedCount()} / ${this.puzzle.targets.length}`,
      accuracy: `${Math.round(this.puzzle.getAverageAccuracy() * 100)}%`,
      axisLabel,
      tideLabel,
      symmetryOrder: this.physics.symmetryOrder,
      selectedShard: selected ? selected.name : 'None',
      shardSpeed: selected ? selected.speed : 0,
      lastHit: this.physics.lastCollisionLabel,
      collisionCount: this.physics.collisionCount,
      dividedStrings: this.physics.getDividedStringCount(),
      detectedRatio: activeRatio
        ? (activeRatio.isExact ? `${activeRatio.segRatio} (${activeRatio.interval})` : activeRatio.segRatio)
        : '—',
      activeStrings: this.physics.getActiveStringCount(),
      totalStrings: this.physics.strings.length,
      input: this.input.getSnapshot(),
    });
  }

  /**
   * Render stained glass background first, then foreground monochord strings & shards.
   */
  render() {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.roseRenderer.render(this.ctx, this.physics.bounds, {
      timeSeconds: this.physics.elapsed,
      dpr: this.dpr,
      lightEnabled: this.lightEnabled,
      reducedMotion: this.reducedMotion,
      pointer: this.input.pointer,
      harmonicEnergy: this.menuOpen ? 0.35 + Math.sin(this.physics.elapsed * 0.9) * 0.14 : this.physics.getTotalHarmonicEnergy(),
    });
    if (!this.menuOpen && !this.howtoOpen && !this.settingsOpen) {
      const s = this.settings.getAll();
      this.sceneRenderer.render(this.ctx, this.physics, {
        reducedMotion: this.reducedMotion,
        puzzle: this.puzzle,
        showGuides: s.showGuides,
        showRatioBadges: s.showRatioBadges,
      });
    }
  }

  stopLoop() {
    this.running = false;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  destroy() {
    this.stopLoop();
    this.reducedMotionMedia?.removeEventListener?.('change', this.handleMotionChange);
    document.removeEventListener?.('fullscreenchange', this.handleFullscreenChange);
    window.removeEventListener?.('orientationchange', this.handleOrientationResize);
    this.input.destroy();
    this.ui.destroy();
    this.audio.destroy();
    this.roseRenderer.destroy();
    this.assets.destroy();
  }
}


  return { GAME_MODES, KaleidoGame };
  });

  __define('js/main.js', function (__require) {
/**
 * Application entry point for Kaleido Monochord.
 * Bootstraps the canvas, handles responsive resizing, and initializes the scene controller.
 */
const { KaleidoGame } = __require('js/core/game.js');
function showFatalError(message) {
  console.error('[Kaleido Monochord]', message);
  const existing = document.getElementById('fatal-error-banner');
  if (existing) {
    existing.textContent = `Unable to start Kaleido Monochord: ${message}`;
    return;
  }
  const banner = document.createElement('div');
  banner.id = 'fatal-error-banner';
  banner.className = 'noscript-banner';
  banner.style.zIndex = '100';
  banner.textContent = `Unable to start Kaleido Monochord: ${message}`;
  document.body?.appendChild(banner);
}

function bootstrap() {
  try {
    const canvas = document.getElementById('game-canvas');
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Missing #game-canvas element in index.html.');
    }

    const game = new KaleidoGame(canvas);

    const handleResize = () => game.resize();
    window.addEventListener('resize', handleResize);

    // Observe element size changes cleanly (e.g. split-screen / mobile browser UI bars)
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => game.resize())
        : null;
    resizeObserver?.observe(canvas);

    // Clean teardown on page unload
    window.addEventListener(
      'beforeunload',
      () => {
        resizeObserver?.disconnect();
        window.removeEventListener('resize', handleResize);
        game.destroy();
      },
      { once: true }
    );

    // Start scene initialization
    game.init().catch((error) => {
      showFatalError(error?.message ?? String(error));
    });
  } catch (error) {
    showFatalError(error?.message ?? String(error));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}


  return {};
  });

  __require('js/main.js');
})();

/**
 * Assets module scaffold.
 * Responsible for loading external assets (images, audio, fonts) when added,
 * and generating lightweight procedural textures cached on offscreen canvases.
 */

import { THEME } from '../config.js';

/**
 * @typedef {Object} AssetManifest
 * @property {Array<{id: string, src: string}>} images
 * @property {Array<{id: string, src: string}>} audio
 */

/** @type {AssetManifest} */
export const DEFAULT_MANIFEST = Object.freeze({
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

export class AssetManager {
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

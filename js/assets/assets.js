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
   * Pre-generate a subtle cathedral glass mottling pattern for authentic light variation.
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

    // Soft glass ripples / mottled tint blobs
    for (let i = 0; i < 64; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const radius = 8 + rng() * 20;
      const isLight = rng() > 0.45;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, isLight ? 'rgba(255, 250, 235, 0.08)' : 'rgba(8, 10, 18, 0.09)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine mineral seed specks
    for (let i = 0; i < 90; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const alpha = 0.02 + rng() * 0.05;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, y, 1.2, 1.2);
    }

    this.textures.set('glassGrain', canvas);
  }

  /**
   * Pre-generate a subtle dark stone speckle texture for the surrounding cathedral wall.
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

    for (let i = 0; i < 320; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 0.6 + rng() * 1.4;
      const alpha = 0.02 + rng() * 0.04;
      ctx.fillStyle = rng() > 0.5
        ? `rgba(180, 188, 214, ${alpha.toFixed(3)})`
        : `rgba(0, 0, 0, ${(alpha * 1.8).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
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

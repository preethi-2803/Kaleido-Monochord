/**
 * Core game / scene controller module.
 * Coordinates state mode, lifecycle hooks, and subsystem orchestration
 * (physics, input, assets, renderer, UI).
 *
 * Gameplay logic is intentionally excluded from this initial architecture pass.
 */

import { APP_CONFIG } from '../config.js';
import { AssetManager } from '../assets/assets.js';
import { PhysicsWorld } from '../physics/physics.js';
import { InputManager } from '../input/input.js';
import { UIManager } from '../ui/ui.js';
import { RoseWindowRenderer } from '../render/roseWindow.js';

/**
 * Valid high-level application modes.
 * @enum {string}
 */
export const GAME_MODES = Object.freeze({
  BOOTING: 'Booting',
  STANDBY: 'Standby',
});

export class KaleidoGame {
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
    this.lightEnabled = true;
    this.infoOpen = false;
    this.dpr = 1;
    this.width = 1;
    this.height = 1;

    this.running = false;
    this.rafId = 0;
    this.lastTimestamp = 0;
    this.fpsSmoothed = 0;

    this.reducedMotionMedia =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    this.reducedMotion = Boolean(this.reducedMotionMedia?.matches);

    // Core subsystems
    this.assets = new AssetManager();
    this.physics = new PhysicsWorld();
    this.renderer = new RoseWindowRenderer(this.assets);
    this.input = new InputManager(this.canvas, {
      onAction: (action) => this.handleAction(action),
      getBounds: () => this.physics.bounds,
    });
    this.ui = new UIManager({
      onToggleLight: () => this.toggleLight(),
      onToggleInfo: () => this.toggleInfo(),
    });

    this.handleMotionChange = (event) => {
      this.reducedMotion = Boolean(event.matches);
    };
    this.reducedMotionMedia?.addEventListener?.('change', this.handleMotionChange);
  }

  /**
   * Load assets, initialize scene bounds, and transition into Standby mode.
   * @returns {Promise<void>}
   */
  async init() {
    await this.assets.load();
    this.resize();
    this.mode = GAME_MODES.STANDBY;
    this.ui.setLightEnabled(this.lightEnabled);
    this.ui.setInfoOpen(this.infoOpen);
    this.ui.setStatus('Standby · No gameplay active');
    this.startLoop();
  }

  /**
   * Resize the backing canvas buffer cleanly for responsive layout & DPR crispness.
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
    this.renderer.bake(bounds, dpr);
  }

  /**
   * Handle named input actions emitted by InputManager.
   * @param {string} action
   */
  handleAction(action) {
    switch (action) {
      case 'toggleInfo':
        this.toggleInfo();
        break;
      case 'toggleLight':
        this.toggleLight();
        break;
      case 'resetView':
        this.resetView();
        break;
      default:
        break;
    }
  }

  toggleLight() {
    this.lightEnabled = !this.lightEnabled;
    this.ui.setLightEnabled(this.lightEnabled);
  }

  toggleInfo() {
    this.infoOpen = !this.infoOpen;
    this.ui.setInfoOpen(this.infoOpen);
  }

  resetView() {
    this.input.resetPointer();
    this.physics.reset();
    this.renderer.bake(this.physics.bounds, this.dpr);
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
      this.render();
      this.input.endFrame();

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  /**
   * Per-frame logic update (advances world clock & refreshes diagnostics UI).
   * @param {number} dtSeconds
   * @param {number} timestampMs
   */
  update(dtSeconds, timestampMs) {
    this.physics.step(dtSeconds);
    this.ui.update(timestampMs, {
      mode: this.mode,
      width: this.width,
      height: this.height,
      dpr: this.dpr,
      fps: this.fpsSmoothed,
      input: this.input.getSnapshot(),
    });
  }

  /**
   * Draw the stained glass rose window scene.
   */
  render() {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.renderer.render(this.ctx, this.physics.bounds, {
      timeSeconds: this.physics.elapsed,
      dpr: this.dpr,
      lightEnabled: this.lightEnabled,
      reducedMotion: this.reducedMotion,
      pointer: this.input.pointer,
    });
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
    this.input.destroy();
    this.ui.destroy();
    this.renderer.destroy();
    this.assets.destroy();
  }
}

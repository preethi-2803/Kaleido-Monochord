/**
 * Unified keyboard and mouse input manager.
 * Tracks held keys, pointer coordinates, mouse buttons, and wheel deltas,
 * and emits action callbacks without coupling directly to game logic.
 */

import { KEY_BINDINGS } from '../config.js';
import { cartesianToPolar } from '../physics/physics.js';

/**
 * @typedef {Object} PointerState
 * @property {number} x
 * @property {number} y
 * @property {boolean} inside
 * @property {number} normalizedX     Range -1..1 relative to canvas center
 * @property {number} normalizedY     Range -1..1 relative to canvas center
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

export class InputManager {
  /**
   * @param {HTMLCanvasElement} target
   * @param {{ onAction?: (action: string) => void, getBounds?: () => import('../physics/physics.js').RoseBounds }} [options]
   */
  constructor(target, options = {}) {
    this.target = target;
    this.onAction = options.onAction ?? (() => {});
    this.getBounds = options.getBounds ?? (() => ({
      width: target.clientWidth || 1,
      height: target.clientHeight || 1,
      centerX: (target.clientWidth || 1) * 0.5,
      centerY: (target.clientHeight || 1) * 0.5,
      radius: Math.min(target.clientWidth || 1, target.clientHeight || 1) * 0.415,
    }));

    /** @type {Set<string>} */
    this.keysDown = new Set();

    /** @type {PointerState} */
    this.pointer = {
      x: 0,
      y: 0,
      inside: false,
      normalizedX: 0,
      normalizedY: 0,
      radiusNormalized: 0,
      angleDegrees: 0,
      primaryDown: false,
      secondaryDown: false,
      buttonsMask: 0,
      wheelDeltaY: 0,
    };

    // Bind listeners once for clean add/remove symmetry
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerUp = this.onPointerUp.bind(this);
    this.handlePointerLeave = this.onPointerLeave.bind(this);
    this.handleWheel = this.onWheel.bind(this);
    this.handleContextMenu = this.onContextMenu.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleBlur = this.onWindowBlur.bind(this);

    this.attach();
  }

  attach() {
    this.target.addEventListener('pointermove', this.handlePointerMove);
    this.target.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.target.addEventListener('pointerleave', this.handlePointerLeave);
    this.target.addEventListener('wheel', this.handleWheel, { passive: true });
    this.target.addEventListener('contextmenu', this.handleContextMenu);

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
    const polar = cartesianToPolar(x, y, bounds);

    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    this.pointer.normalizedX = rect.width > 0 ? (x / rect.width) * 2 - 1 : 0;
    this.pointer.normalizedY = rect.height > 0 ? (y / rect.height) * 2 - 1 : 0;
    this.pointer.radiusNormalized = polar.radiusNormalized;
    this.pointer.angleDegrees = polar.angleDegrees;
  }

  /** @param {PointerEvent} event */
  onPointerMove(event) {
    this.updatePointerPosition(event);
    this.pointer.buttonsMask = event.buttons;
  }

  /** @param {PointerEvent} event */
  onPointerDown(event) {
    this.target.focus({ preventScroll: true });
    this.updatePointerPosition(event);
    this.pointer.buttonsMask = event.buttons;
    this.pointer.primaryDown = (event.buttons & 1) === 1;
    this.pointer.secondaryDown = (event.buttons & 2) === 2;
  }

  /** @param {PointerEvent} event */
  onPointerUp(event) {
    this.pointer.buttonsMask = event.buttons;
    this.pointer.primaryDown = (event.buttons & 1) === 1;
    this.pointer.secondaryDown = (event.buttons & 2) === 2;
  }

  onPointerLeave() {
    this.pointer.inside = false;
  }

  /** @param {WheelEvent} event */
  onWheel(event) {
    this.pointer.wheelDeltaY = event.deltaY;
  }

  /** @param {MouseEvent} event */
  onContextMenu(event) {
    // Allow normal browser menu outside gameplay; prevent only if secondary gameplay uses it later
    void event;
  }

  /** @param {KeyboardEvent} event */
  onKeyDown(event) {
    // Ignore typing inside future form inputs
    const tag = event.target instanceof HTMLElement ? event.target.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    this.keysDown.add(event.code);

    if (event.code === 'Space' || event.code.startsWith('Arrow')) {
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
    this.pointer.primaryDown = false;
    this.pointer.secondaryDown = false;
    this.pointer.buttonsMask = 0;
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
    this.pointer.inside = false;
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
    this.target.removeEventListener('pointerleave', this.handlePointerLeave);
    this.target.removeEventListener('wheel', this.handleWheel);
    this.target.removeEventListener('contextmenu', this.handleContextMenu);

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }
}

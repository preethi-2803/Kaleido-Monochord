/**
 * Physics module scaffold.
 * Provides rose-window spatial geometry, coordinate transforms (Cartesian <-> Polar),
 * bounds tracking, and a fixed-timestep update hook.
 *
 * No gameplay physics (collisions, strings, harmonics, projectiles) are implemented yet.
 */

import { APP_CONFIG, ROSE_GEOMETRY } from '../config.js';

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
 * @property {number} radiusNormalized  Distance from center divided by window radius (0..inf)
 * @property {number} angleRadians      Angle in radians (-PI..PI)
 * @property {number} angleDegrees      Angle in degrees (0..360)
 */

/**
 * Convert Cartesian viewport coordinates to polar coordinates relative to the rose center.
 * @param {number} x
 * @param {number} y
 * @param {RoseBounds} bounds
 * @returns {PolarCoord}
 */
export function cartesianToPolar(x, y, bounds) {
  const dx = x - bounds.centerX;
  const dy = y - bounds.centerY;
  const radius = bounds.radius > 0 ? Math.hypot(dx, dy) / bounds.radius : 0;
  const angleRadians = Math.atan2(dy, dx);
  const angleDegrees = ((angleRadians * 180) / Math.PI + 360) % 360;

  return {
    radiusNormalized: radius,
    angleRadians,
    angleDegrees,
  };
}

/**
 * Convert normalized polar coordinates back to Cartesian canvas coordinates.
 * @param {number} radiusNormalized
 * @param {number} angleRadians
 * @param {RoseBounds} bounds
 * @returns {{x: number, y: number}}
 */
export function polarToCartesian(radiusNormalized, angleRadians, bounds) {
  const r = radiusNormalized * bounds.radius;
  return {
    x: bounds.centerX + Math.cos(angleRadians) * r,
    y: bounds.centerY + Math.sin(angleRadians) * r,
  };
}

/**
 * Clamp a numeric value within [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class PhysicsWorld {
  constructor() {
    /** @type {number} */
    this.fixedDelta = APP_CONFIG.fixedDeltaSeconds;
    /** @type {number} */
    this.accumulator = 0;
    /** @type {number} */
    this.elapsed = 0;

    /** @type {RoseBounds} */
    this.bounds = {
      width: 0,
      height: 0,
      centerX: 0,
      centerY: 0,
      radius: 0,
    };

    /** Placeholder container for future physics bodies/strings */
    this.bodies = [];
  }

  /**
   * Recompute centered rose window layout metrics from logical canvas dimensions.
   * @param {number} width
   * @param {number} height
   * @returns {RoseBounds}
   */
  setViewport(width, height) {
    const safeWidth = Math.max(1, width);
    const safeHeight = Math.max(1, height);
    const minDim = Math.min(safeWidth, safeHeight);

    this.bounds = {
      width: safeWidth,
      height: safeHeight,
      centerX: safeWidth * 0.5,
      centerY: safeHeight * 0.5,
      radius: minDim * ROSE_GEOMETRY.paddingFactor,
    };

    return this.bounds;
  }

  /**
   * Fixed-timestep simulation pump.
   * Currently advances only the world clock; gameplay solvers plug into `fixedStep`.
   * @param {number} dtSeconds
   */
  step(dtSeconds) {
    const clampedDt = clamp(dtSeconds, 0, APP_CONFIG.maxFrameDeltaSeconds);
    this.accumulator += clampedDt;

    while (this.accumulator >= this.fixedDelta) {
      this.fixedStep(this.fixedDelta);
      this.accumulator -= this.fixedDelta;
    }
  }

  /**
   * Single deterministic physics step (intentionally empty prior to gameplay phase).
   * @param {number} dt
   */
  fixedStep(dt) {
    this.elapsed += dt;
  }

  /**
   * Check whether a viewport point lies inside the rose window glass radius.
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  isInsideWindow(x, y) {
    const polar = cartesianToPolar(x, y, this.bounds);
    return polar.radiusNormalized <= ROSE_GEOMETRY.outerRimRatio;
  }

  /**
   * Reset physics state cleanly.
   */
  reset() {
    this.accumulator = 0;
    this.elapsed = 0;
    this.bodies.length = 0;
  }
}

/**
 * Physics & geometric state module for Kaleido Monochord.
 * Handles rose-window coordinate transforms, harmonic monochord string vibrations,
 * movable symmetry shards, circular bounds clamping, and symmetrical mirror math.
 */

import {
  APP_CONFIG,
  DEFAULT_SYMMETRY_ORDER,
  INITIAL_SHARDS,
  INTERACTION_CONFIG,
  MONOCHORD_STRINGS,
  ROSE_GEOMETRY,
  SYMMETRY_ORDERS,
} from '../config.js';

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
 * @typedef {Object} MonochordStringState
 * @property {string} id
 * @property {string} key
 * @property {string} label
 * @property {number} ratio
 * @property {number} yRatio
 * @property {string} colorKey
 * @property {number} visualHz
 * @property {number} amplitude       Normalized wave amplitude (0..max)
 * @property {number} phase           Oscillation phase in radians
 * @property {number} glow            Flash/resonance intensity (0..1)
 * @property {number} pluckPointX     Normalized horizontal position along string (-1..1)
 * @property {boolean} hovered
 * @property {number} dragOffsetY     Normalized live drag displacement (-max..max)
 * @property {number} pluckCount
 */

/**
 * @typedef {Object} SymmetryShardState
 * @property {string} id
 * @property {string} name
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} prevXRatio
 * @property {number} prevYRatio
 * @property {number} sizeRatio
 * @property {number} rotation
 * @property {string} colorKey
 * @property {boolean} hovered
 * @property {boolean} dragging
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
 * Convert canvas pixel coordinates to normalized rose-window Cartesian coordinates (1 = R).
 * @param {number} x
 * @param {number} y
 * @param {RoseBounds} bounds
 * @returns {{xRatio: number, yRatio: number}}
 */
export function canvasToNormalized(x, y, bounds) {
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
export function normalizedToCanvas(xRatio, yRatio, bounds) {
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
export function getChordHalfSpan(yRatio) {
  const span = ROSE_GEOMETRY.chordSpanRatio;
  const inside = Math.max(0, span * span - yRatio * yRatio);
  return { xHalfRatio: Math.sqrt(inside) };
}

/**
 * Compute the rotated mirror transforms for a shard under N-fold rotational symmetry.
 * @param {SymmetryShardState} shard
 * @param {number} symmetryOrder
 * @returns {Array<{xRatio: number, yRatio: number, rotation: number, isPrimary: boolean, index: number}>}
 */
export function getShardSymmetryCopies(shard, symmetryOrder) {
  const count = Math.max(1, Math.round(symmetryOrder));
  const step = TWO_PI / count;
  const copies = [];

  for (let i = 0; i < count; i += 1) {
    const angle = i * step;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    copies.push({
      xRatio: shard.xRatio * cos - shard.yRatio * sin,
      yRatio: shard.xRatio * sin + shard.yRatio * cos,
      rotation: shard.rotation + angle,
      isPrimary: i === 0,
      index: i,
    });
  }

  return copies;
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

    /** @type {number} */
    this.symmetryOrder = DEFAULT_SYMMETRY_ORDER;
    /** @type {number} */
    this.selectedShardIndex = 0;

    /** @type {MonochordStringState[]} */
    this.strings = [];
    /** @type {SymmetryShardState[]} */
    this.shards = [];

    this.resetEntities();
  }

  /**
   * Populate monochord strings and movable symmetry shards from defaults.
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
      pluckCount: 0,
    }));

    this.shards = INITIAL_SHARDS.map((def) => ({
      ...def,
      prevXRatio: def.xRatio,
      prevYRatio: def.yRatio,
      hovered: false,
      dragging: false,
    }));

    this.selectedShardIndex = 0;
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
   * Get the currently selected shard.
   * @returns {SymmetryShardState | null}
   */
  getSelectedShard() {
    return this.shards[this.selectedShardIndex] ?? null;
  }

  /**
   * Cycle symmetry order through configured choices (4, 6, 8, 12).
   * @returns {number}
   */
  cycleSymmetryOrder() {
    const currentIdx = SYMMETRY_ORDERS.indexOf(this.symmetryOrder);
    const nextIdx = (currentIdx + 1) % SYMMETRY_ORDERS.length;
    this.symmetryOrder = SYMMETRY_ORDERS[nextIdx];
    return this.symmetryOrder;
  }

  /**
   * Select next or previous symmetry shard.
   * @param {1 | -1} [direction]
   * @returns {SymmetryShardState | null}
   */
  cycleSelectedShard(direction = 1) {
    if (this.shards.length === 0) return null;
    this.selectedShardIndex =
      (this.selectedShardIndex + direction + this.shards.length) % this.shards.length;
    return this.getSelectedShard();
  }

  /**
   * Clamp a normalized point inside the movable rose glass radius.
   * @param {number} xRatio
   * @param {number} yRatio
   * @param {number} [marginRatio]
   * @returns {{xRatio: number, yRatio: number}}
   */
  clampInsideWindow(xRatio, yRatio, marginRatio = 0) {
    const maxR = Math.max(0.08, ROSE_GEOMETRY.shardBoundaryRatio - marginRatio);
    const dist = Math.hypot(xRatio, yRatio);
    if (dist <= maxR || dist === 0) {
      return { xRatio, yRatio };
    }
    const scale = maxR / dist;
    return { xRatio: xRatio * scale, yRatio: yRatio * scale };
  }

  /**
   * Move a shard to normalized target coordinates and pluck any string it crosses.
   * @param {number} index
   * @param {number} targetXRatio
   * @param {number} targetYRatio
   * @param {{ pluckOnCross?: boolean }} [options]
   * @returns {boolean}
   */
  moveShardTo(index, targetXRatio, targetYRatio, options = {}) {
    const shard = this.shards[index];
    if (!shard) return false;

    const pluckOnCross = options.pluckOnCross ?? true;
    const prevY = shard.yRatio;
    const clamped = this.clampInsideWindow(targetXRatio, targetYRatio, shard.sizeRatio * 0.65);

    shard.prevXRatio = shard.xRatio;
    shard.prevYRatio = shard.yRatio;
    shard.xRatio = clamped.xRatio;
    shard.yRatio = clamped.yRatio;

    const movedDist = Math.hypot(shard.xRatio - shard.prevXRatio, shard.yRatio - shard.prevYRatio);

    if (pluckOnCross && movedDist > 0.001) {
      for (const str of this.strings) {
        const crossedUp = prevY > str.yRatio && shard.yRatio <= str.yRatio;
        const crossedDown = prevY < str.yRatio && shard.yRatio >= str.yRatio;
        if (crossedUp || crossedDown) {
          const { xHalfRatio } = getChordHalfSpan(str.yRatio);
          if (Math.abs(shard.xRatio) <= xHalfRatio) {
            const strength = clamp(0.45 + movedDist * 8.0, 0.45, 0.92);
            const normX = xHalfRatio > 0 ? shard.xRatio / xHalfRatio : 0;
            this.pluckString(str.id, strength, normX);
          }
        }
      }
    }

    return movedDist > 0.0001;
  }

  /**
   * Move the selected shard smoothly using a keyboard velocity direction vector.
   * @param {number} dirX  (-1..1)
   * @param {number} dirY  (-1..1)
   * @param {number} dtSeconds
   */
  nudgeSelectedShard(dirX, dirY, dtSeconds) {
    if (dirX === 0 && dirY === 0) return;
    const shard = this.getSelectedShard();
    if (!shard) return;

    const len = Math.hypot(dirX, dirY);
    const nx = dirX / len;
    const ny = dirY / len;
    const step = INTERACTION_CONFIG.shardKeyboardSpeed * dtSeconds;
    this.moveShardTo(
      this.selectedShardIndex,
      shard.xRatio + nx * step,
      shard.yRatio + ny * step,
      { pluckOnCross: true }
    );
  }

  /**
   * Rotate the selected shard around its local center.
   * @param {number} deltaRadians
   */
  rotateSelectedShard(deltaRadians) {
    const shard = this.getSelectedShard();
    if (!shard) return;
    shard.rotation = (shard.rotation + deltaRadians) % TWO_PI;
  }

  /**
   * Pluck a monochord string by id or 0-based index.
   * @param {string | number} identifier
   * @param {number} [strength]       0.1..1.2
   * @param {number} [pluckPointX]    -1..1 along the chord
   * @returns {MonochordStringState | null}
   */
  pluckString(identifier, strength = 0.85, pluckPointX = 0) {
    const str = typeof identifier === 'number'
      ? this.strings[identifier]
      : this.strings.find((s) => s.id === identifier);
    if (!str) return null;

    const clampedStrength = clamp(strength, 0.15, 1.2);
    str.amplitude = INTERACTION_CONFIG.stringMaxAmplitudeRatio * clampedStrength;
    str.phase = 0;
    str.glow = Math.max(str.glow, clamp(clampedStrength, 0.3, 1.0));
    str.pluckPointX = clamp(pluckPointX, -0.85, 0.85);
    str.dragOffsetY = 0;
    str.pluckCount += 1;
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
    const normX = xHalfRatio > 0 ? shard.xRatio / xHalfRatio : 0;
    return this.pluckString(best.id, 0.9, normX);
  }

  /**
   * Find the topmost shard under a normalized coordinate point.
   * @param {number} xRatio
   * @param {number} yRatio
   * @returns {number} Shard index, or -1 if none
   */
  hitTestShard(xRatio, yRatio) {
    for (let i = this.shards.length - 1; i >= 0; i -= 1) {
      const shard = this.shards[i];
      const hitR = shard.sizeRatio * 1.18;
      if (Math.hypot(xRatio - shard.xRatio, yRatio - shard.yRatio) <= hitR) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Find the monochord string closest to a normalized coordinate point within threshold.
   * @param {number} xRatio
   * @param {number} yRatio
   * @returns {MonochordStringState | null}
   */
  hitTestString(xRatio, yRatio) {
    let best = null;
    let bestDist = INTERACTION_CONFIG.stringHitThresholdRatio;

    for (const str of this.strings) {
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (Math.abs(xRatio) > xHalfRatio + 0.02) continue;
      const d = Math.abs(yRatio - str.yRatio);
      if (d < bestDist) {
        bestDist = d;
        best = str;
      }
    }

    return best;
  }

  /**
   * Update hover flags for shards and strings based on normalized pointer position.
   * @param {number} xRatio
   * @param {number} yRatio
   * @param {boolean} inside
   */
  updateHover(xRatio, yRatio, inside) {
    for (const shard of this.shards) shard.hovered = false;
    for (const str of this.strings) str.hovered = false;

    if (!inside) return;

    const shardIdx = this.hitTestShard(xRatio, yRatio);
    if (shardIdx !== -1) {
      this.shards[shardIdx].hovered = true;
      return;
    }

    const str = this.hitTestString(xRatio, yRatio);
    if (str) {
      str.hovered = true;
    }
  }

  /**
   * Fixed-timestep simulation pump.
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
   * Single deterministic physics step: decays vibrating monochord strings and glow halos.
   * @param {number} dt
   */
  fixedStep(dt) {
    this.elapsed += dt;

    const decay = Math.exp(-INTERACTION_CONFIG.stringDamping * dt);
    const glowDecay = Math.exp(-3.4 * dt);

    for (const str of this.strings) {
      if (str.amplitude > 0.00025) {
        str.phase += str.visualHz * TWO_PI * dt;
        str.amplitude *= decay;
      } else {
        str.amplitude = 0;
        str.phase = 0;
      }

      if (str.glow > 0.002) {
        str.glow *= glowDecay;
      } else {
        str.glow = 0;
      }
    }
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
   * Count how many strings are currently vibrating.
   * @returns {number}
   */
  getActiveStringCount() {
    let count = 0;
    for (const str of this.strings) {
      if (str.amplitude > 0.0005 || str.dragOffsetY !== 0) count += 1;
    }
    return count;
  }

  /**
   * Reset physics state, strings, shards, and symmetry order to clean defaults.
   */
  reset() {
    this.accumulator = 0;
    this.elapsed = 0;
    this.symmetryOrder = DEFAULT_SYMMETRY_ORDER;
    this.resetEntities();
  }
}

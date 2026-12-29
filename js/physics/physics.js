/**
 * Physics, smooth movement, and collision detection module for Kaleido Monochord.
 * Handles rose-window coordinate transforms, harmonic monochord string vibrations,
 * velocity-smoothed shard motion (keyboard inertia & damped mouse drag),
 * swept string collisions, circular boundary bounces, trails, and ripple effects.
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
 * @property {number} amplitude
 * @property {number} phase
 * @property {number} glow
 * @property {number} pluckPointX
 * @property {boolean} hovered
 * @property {number} dragOffsetY
 * @property {number} pluckCount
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
 * @property {number} hitFlash
 * @property {number} boundaryFlash
 * @property {TrailPoint[]} trail
 * @property {Record<string, number>} stringCooldowns
 */

/**
 * @typedef {Object} CollisionRipple
 * @property {'string' | 'boundary'} kind
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} angleRadians   Used for boundary impact arcs
 * @property {string} colorKey
 * @property {number} age
 * @property {number} duration
 * @property {number} strength
 * @property {boolean} mirrored
 */

/**
 * @typedef {Object} CollisionEvent
 * @property {'string' | 'boundary'} kind
 * @property {string} shardId
 * @property {string} shardName
 * @property {string} [stringId]
 * @property {string} [stringLabel]
 * @property {number} xRatio
 * @property {number} yRatio
 * @property {number} impactSpeed
 * @property {number} time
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
 * Compute rotated mirror transforms for a shard under N-fold rotational symmetry.
 * @param {{ xRatio: number, yRatio: number, rotation?: number }} point
 * @param {number} symmetryOrder
 * @returns {Array<{xRatio: number, yRatio: number, rotation: number, isPrimary: boolean, index: number}>}
 */
export function getShardSymmetryCopies(point, symmetryOrder) {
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
 * Clamp a numeric value within [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Check if a swept vertical segment (prevY -> nextY) crosses a horizontal line at lineY,
 * returning the interpolation fraction t in [0, 1] or null if it did not cross.
 * @param {number} prevY
 * @param {number} nextY
 * @param {number} lineY
 * @returns {number | null}
 */
export function getVerticalCrossingT(prevY, nextY, lineY) {
  const dy = nextY - prevY;
  if (Math.abs(dy) < 1e-7) return null;

  const crossedDown = prevY < lineY && nextY >= lineY;
  const crossedUp = prevY > lineY && nextY <= lineY;
  if (!crossedDown && !crossedUp) return null;

  return clamp((lineY - prevY) / dy, 0, 1);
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

    /** @type {{ x: number, y: number }} */
    this.keyboardInput = { x: 0, y: 0 };

    /** @type {MonochordStringState[]} */
    this.strings = [];
    /** @type {SymmetryShardState[]} */
    this.shards = [];
    /** @type {CollisionRipple[]} */
    this.ripples = [];
    /** @type {CollisionEvent[]} */
    this.recentCollisions = [];
    /** @type {number} */
    this.collisionCount = 0;
    /** @type {number} */
    this.boundaryGlow = 0;
    /** @type {string} */
    this.lastCollisionLabel = 'None';
    /** @type {number} */
    this.lastCollisionTimestamp = -10;

    this.resetEntities();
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
      pluckCount: 0,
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
      hitFlash: 0,
      boundaryFlash: 0,
      trail: [],
      stringCooldowns: {},
    }));

    this.selectedShardIndex = 0;
    this.keyboardInput = { x: 0, y: 0 };
    this.ripples = [];
    this.recentCollisions = [];
    this.collisionCount = 0;
    this.boundaryGlow = 0;
    this.lastCollisionLabel = 'None';
    this.lastCollisionTimestamp = -10;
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

  /**
   * Begin smooth mouse dragging for a shard.
   * @param {number} index
   * @param {number} targetXRatio
   * @param {number} targetYRatio
   */
  beginShardDrag(index, targetXRatio, targetYRatio) {
    const shard = this.shards[index];
    if (!shard) return;

    this.selectedShardIndex = index;
    shard.dragging = true;
    const clamped = this.clampInsideWindow(targetXRatio, targetYRatio, this.getShardCollisionRadius(shard));
    shard.targetXRatio = clamped.xRatio;
    shard.targetYRatio = clamped.yRatio;
  }

  /**
   * Update the desired target position while smoothly dragging a shard with the mouse.
   * @param {number} index
   * @param {number} targetXRatio
   * @param {number} targetYRatio
   */
  setShardDragTarget(index, targetXRatio, targetYRatio) {
    const shard = this.shards[index];
    if (!shard) return;

    // Allow target slightly past boundary so pushing into the rim generates clear contact feedback
    const maxTargetR = ROSE_GEOMETRY.shardBoundaryRatio + 0.08;
    const dist = Math.hypot(targetXRatio, targetYRatio);
    if (dist > maxTargetR && dist > 0) {
      const s = maxTargetR / dist;
      shard.targetXRatio = targetXRatio * s;
      shard.targetYRatio = targetYRatio * s;
    } else {
      shard.targetXRatio = targetXRatio;
      shard.targetYRatio = targetYRatio;
    }
  }

  /**
   * Release a dragged shard cleanly, preserving gentle residual inertia.
   * @param {number} index
   */
  endShardDrag(index) {
    const shard = this.shards[index];
    if (!shard) return;

    shard.dragging = false;
    shard.targetXRatio = shard.xRatio;
    shard.targetYRatio = shard.yRatio;
  }

  /**
   * Compute a shard's effective circular collision radius in normalized rose coordinates.
   * @param {SymmetryShardState} shard
   * @returns {number}
   */
  getShardCollisionRadius(shard) {
    return shard.sizeRatio * INTERACTION_CONFIG.shardCollisionRadiusScale;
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
   * Immediately reposition a shard (used for snapping/testing) and resolve collisions.
   * @param {number} index
   * @param {number} targetXRatio
   * @param {number} targetYRatio
   * @param {{ pluckOnCross?: boolean, dt?: number }} [options]
   * @returns {boolean}
   */
  moveShardTo(index, targetXRatio, targetYRatio, options = {}) {
    const shard = this.shards[index];
    if (!shard) return false;

    const dt = options.dt ?? this.fixedDelta;
    const pluckOnCross = options.pluckOnCross ?? true;

    shard.prevXRatio = shard.xRatio;
    shard.prevYRatio = shard.yRatio;
    shard.xRatio = targetXRatio;
    shard.yRatio = targetYRatio;
    shard.targetXRatio = targetXRatio;
    shard.targetYRatio = targetYRatio;

    if (dt > 0) {
      shard.vx = (shard.xRatio - shard.prevXRatio) / dt;
      shard.vy = (shard.yRatio - shard.prevYRatio) / dt;
      shard.speed = Math.hypot(shard.vx, shard.vy);
      shard.isMoving = shard.speed > 0.015;
    }

    const hitBoundary = this.resolveBoundaryCollision(shard);
    if (pluckOnCross) {
      this.detectStringCollisions(shard, shard.prevXRatio, shard.prevYRatio);
    }

    if (shard.speed >= INTERACTION_CONFIG.trailMinSpeed) {
      this.pushTrailPoint(shard);
    }

    return hitBoundary || Math.hypot(shard.xRatio - shard.prevXRatio, shard.yRatio - shard.prevYRatio) > 0.0001;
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
   * Detect and resolve collision between a shard and the circular rose window rim.
   * Clamps inside boundary, applies soft bounce restitution, and emits visual feedback.
   * @param {SymmetryShardState} shard
   * @returns {boolean} True when boundary contact occurred
   */
  resolveBoundaryCollision(shard) {
    const collisionR = this.getShardCollisionRadius(shard);
    const maxCenterR = Math.max(0.08, ROSE_GEOMETRY.shardBoundaryRatio - collisionR);
    const dist = Math.hypot(shard.xRatio, shard.yRatio);

    if (dist < maxCenterR - 0.002) {
      shard.touchingBoundary = false;
      return false;
    }

    if (dist < maxCenterR) {
      shard.touchingBoundary = false;
      return false;
    }

    const nx = dist > 0 ? shard.xRatio / dist : 0;
    const ny = dist > 0 ? shard.yRatio / dist : -1;

    // Project back onto the valid circular track
    shard.xRatio = nx * maxCenterR;
    shard.yRatio = ny * maxCenterR;

    const vn = shard.vx * nx + shard.vy * ny;
    const wasTouching = shard.touchingBoundary;
    shard.touchingBoundary = true;

    // Trigger bounce & rim feedback when hitting outward with meaningful speed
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
        this.ripples.push({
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
      }
    } else if (!shard.dragging && vn > 0) {
      // Gently zero tiny outward creep so resting against the rim stays rock-steady
      shard.vx -= vn * nx;
      shard.vy -= vn * ny;
    }

    return true;
  }

  /**
   * Detect continuous swept collisions between a shard path and every monochord string.
   * Respects exact chord horizontal endpoints and per-(shard, string) cooldown.
   * @param {SymmetryShardState} shard
   * @param {number} prevX
   * @param {number} prevY
   * @returns {MonochordStringState[]} Strings struck during this step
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
      } else {
        // Also catch grazing contact when edge of shard touches chord while moving
        const distToLine = Math.abs(shard.yRatio - str.yRatio);
        const prevDistToLine = Math.abs(prevY - str.yRatio);
        const movingToward = distToLine < prevDistToLine;
        if (movingToward && distToLine <= hitR * 0.55 && Math.abs(shard.xRatio) <= xHalfRatio + hitR * 0.5) {
          hit = true;
          contactX = clamp(shard.xRatio, -xHalfRatio, xHalfRatio);
        }
      }

      if (!hit) continue;

      const clampedContactX = clamp(contactX, -xHalfRatio, xHalfRatio);
      const normX = xHalfRatio > 0 ? clampedContactX / xHalfRatio : 0;
      const impactSpeed = Math.max(0.18, Math.abs(shard.vy), shard.speed * 0.6);
      const strength = clamp(0.42 + impactSpeed * 0.55, 0.42, 1.15);

      this.pluckString(str.id, strength, normX);
      shard.stringCooldowns[str.id] = INTERACTION_CONFIG.stringCollisionCooldown;
      shard.hitFlash = Math.max(shard.hitFlash, clamp(strength * 0.9, 0.5, 1.0));

      // Subtle tactile resistance when gliding across a string under keyboard inertia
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

      this.ripples.push({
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

      struck.push(str);
    }

    return struck;
  }

  /**
   * Append a position sample to the shard's motion trail ring buffer.
   * @param {SymmetryShardState} shard
   */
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
   * Store a collision event and update the human-readable status label.
   * @param {CollisionEvent} event
   */
  recordCollision(event) {
    this.collisionCount += 1;
    this.lastCollisionTimestamp = this.elapsed;
    this.lastCollisionLabel = event.kind === 'boundary'
      ? `${event.shardName} · Rim`
      : `${event.shardName} · ${event.stringLabel}`;
    this.recentCollisions.push(event);
    if (this.recentCollisions.length > 16) {
      this.recentCollisions.shift();
    }
  }

  /**
   * Pluck a monochord string by id or 0-based index.
   * @param {string | number} identifier
   * @param {number} [strength]
   * @param {number} [pluckPointX]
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
    const normX = xHalfRatio > 0 ? clamp(shard.xRatio / xHalfRatio, -1, 1) : 0;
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
      const hitR = shard.sizeRatio * 1.24;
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
   * Single deterministic physics step:
   * - Integrates smooth mouse-drag spring follow & keyboard velocity inertia
   * - Detects & resolves window boundary collisions and swept string collisions
   * - Decays motion trails, hit flashes, ripples, and string standing waves
   * @param {number} dt
   */
  fixedStep(dt) {
    this.elapsed += dt;

    const waveDecay = Math.exp(-INTERACTION_CONFIG.stringDamping * dt);
    const glowDecay = Math.exp(-3.4 * dt);
    const shardDrag = Math.exp(-INTERACTION_CONFIG.shardDamping * dt);
    const flashDecay = Math.exp(-5.0 * dt);

    // 1. Update shards (smooth motion, trails, cooldowns, collisions)
    this.shards.forEach((shard, idx) => {
      shard.prevXRatio = shard.xRatio;
      shard.prevYRatio = shard.yRatio;

      // Cooldown timers for string re-collision
      for (const strId of Object.keys(shard.stringCooldowns)) {
        shard.stringCooldowns[strId] = Math.max(0, shard.stringCooldowns[strId] - dt);
      }

      if (shard.dragging) {
        // Silky spring-damped tracking toward mouse target
        const dx = shard.targetXRatio - shard.xRatio;
        const dy = shard.targetYRatio - shard.yRatio;
        const stiffness = INTERACTION_CONFIG.shardDragStiffness;
        let desiredVx = dx * stiffness;
        let desiredVy = dy * stiffness;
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
        // Smooth keyboard acceleration toward target speed
        shard.vx += this.keyboardInput.x * INTERACTION_CONFIG.shardAccel * dt;
        shard.vy += this.keyboardInput.y * INTERACTION_CONFIG.shardAccel * dt;
        const spd = Math.hypot(shard.vx, shard.vy);
        if (spd > INTERACTION_CONFIG.shardMaxSpeed) {
          const s = INTERACTION_CONFIG.shardMaxSpeed / spd;
          shard.vx *= s;
          shard.vy *= s;
        }
      } else {
        // Smooth exponential deceleration (inertia glide to rest)
        shard.vx *= shardDrag;
        shard.vy *= shardDrag;
        if (Math.abs(shard.vx) < 0.002) shard.vx = 0;
        if (Math.abs(shard.vy) < 0.002) shard.vy = 0;
      }

      // Integrate position
      shard.xRatio += shard.vx * dt;
      shard.yRatio += shard.vy * dt;
      shard.speed = Math.hypot(shard.vx, shard.vy);
      shard.isMoving = shard.speed > 0.02;

      // Resolve collisions with circular rose window rim & monochord strings
      this.resolveBoundaryCollision(shard);
      if (shard.xRatio !== shard.prevXRatio || shard.yRatio !== shard.prevYRatio) {
        this.detectStringCollisions(shard, shard.prevXRatio, shard.prevYRatio);
      }

      // Update motion trail
      for (let t = shard.trail.length - 1; t >= 0; t -= 1) {
        shard.trail[t].age += dt;
        if (shard.trail[t].age > 0.34) {
          shard.trail.splice(t, 1);
        }
      }
      if (shard.speed >= INTERACTION_CONFIG.trailMinSpeed) {
        this.pushTrailPoint(shard);
      }

      // Decay flashes
      shard.hitFlash = shard.hitFlash > 0.005 ? shard.hitFlash * flashDecay : 0;
      shard.boundaryFlash = shard.boundaryFlash > 0.005 ? shard.boundaryFlash * flashDecay : 0;
    });

    // 2. Decay overall boundary rim highlight
    this.boundaryGlow = this.boundaryGlow > 0.004 ? this.boundaryGlow * Math.exp(-3.8 * dt) : 0;

    // 3. Decay monochord string standing waves & glow
    for (const str of this.strings) {
      if (str.amplitude > 0.00025) {
        str.phase += str.visualHz * TWO_PI * dt;
        str.amplitude *= waveDecay;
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

    // 4. Advance & expire collision ripples
    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].duration) {
        this.ripples.splice(i, 1);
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
   * Reset physics state, strings, shards, collisions, and symmetry order to defaults.
   */
  reset() {
    this.accumulator = 0;
    this.elapsed = 0;
    this.symmetryOrder = DEFAULT_SYMMETRY_ORDER;
    this.resetEntities();
  }
}

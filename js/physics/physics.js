/**
 * Physics, realistic multi-harmonic monochord string simulation, division-point
 * ratio detection, smooth shard movement, and collision detection.
 */

import {
  APP_CONFIG,
  AXIS_CONFIG,
  DEFAULT_SYMMETRY_ORDER,
  HARMONIC_DIVISIONS,
  INITIAL_SHARDS,
  INTERACTION_CONFIG,
  MONOCHORD_STRINGS,
  ROSE_GEOMETRY,
  SYMMETRY_ORDERS,
  TIDE_CONFIG,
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
export function exciteSegment(seg, strength, pluckT, maxAmp) {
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
export function stepSegment(seg, baseVisualHz, lengthRatio, dt) {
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
export function sampleSegmentDisplacement(seg, u, tideSkew = 0) {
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
export function detectHarmonicRatio(p, tolerance = INTERACTION_CONFIG.ratioSnapTolerance) {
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
export function cartesianToPolar(x, y, bounds) {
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
 * Compute rotated mirror transforms for a shard/point under N-fold rotational symmetry.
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
 * Wrap any angle difference into the shortest signed range [-PI, PI].
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function normalizeAngleDiff(a, b) {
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
export function evaluateAxisAlignment(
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
export function evaluateShardAxisAlignment(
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
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Check if a swept vertical segment (prevY -> nextY) crosses a horizontal line at lineY.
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

export class PhysicsWorld {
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

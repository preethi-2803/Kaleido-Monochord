/**
 * Centralized configuration for Kaleido Monochord.
 * Keeps theme colors, rose window geometry ratios, monochord string tuning,
 * movable shard defaults, and input bindings in one place.
 */

export const APP_CONFIG = Object.freeze({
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
export const THEME = Object.freeze({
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
export const ROSE_GEOMETRY = Object.freeze({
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
export const MONOCHORD_STRINGS = Object.freeze([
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
export const SYMMETRY_ORDERS = Object.freeze([4, 6, 8, 12]);
export const DEFAULT_SYMMETRY_ORDER = 6;

/**
 * Initial movable symmetry shards positioned in clean geometric balance.
 * Coordinates (xRatio, yRatio) are normalized relative to rose window radius R.
 */
export const INITIAL_SHARDS = Object.freeze([
  Object.freeze({ id: 'shard-1', name: 'Amber Prism', xRatio: 0.0, yRatio: -0.60, sizeRatio: 0.072, rotation: 0, colorKey: 'amber' }),
  Object.freeze({ id: 'shard-2', name: 'Sapphire Kite', xRatio: 0.34, yRatio: -0.20, sizeRatio: 0.062, rotation: Math.PI / 6, colorKey: 'sapphire' }),
  Object.freeze({ id: 'shard-3', name: 'Ruby Diamond', xRatio: -0.28, yRatio: 0.24, sizeRatio: 0.060, rotation: -Math.PI / 4, colorKey: 'ruby' }),
]);

/**
 * Keyboard movement, physics smoothing, and collision tuning constants.
 */
export const INTERACTION_CONFIG = Object.freeze({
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
export const HARMONIC_DIVISIONS = Object.freeze([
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
export const TIDE_CONFIG = Object.freeze({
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
export const AXIS_CONFIG = Object.freeze({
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
export const KEY_BINDINGS = Object.freeze({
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

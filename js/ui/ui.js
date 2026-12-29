/**
 * UI / HUD controller module.
 * Owns DOM bindings for the minimal stained-glass overlay and throttles live readouts.
 */

export class UIManager {
  /**
   * @param {{
   *   onToggleLight?: () => void,
   *   onToggleInfo?: () => void,
   *   onCycleSymmetry?: () => void,
   *   onReset?: () => void,
   * }} [callbacks]
   */
  constructor(callbacks = {}) {
    this.onToggleLight = callbacks.onToggleLight ?? (() => {});
    this.onToggleInfo = callbacks.onToggleInfo ?? (() => {});
    this.onCycleSymmetry = callbacks.onCycleSymmetry ?? (() => {});
    this.onReset = callbacks.onReset ?? (() => {});

    this.elements = {
      btnSymmetry: document.getElementById('btn-symmetry'),
      btnReset: document.getElementById('btn-reset'),
      btnShimmer: document.getElementById('btn-shimmer'),
      btnInfo: document.getElementById('btn-info'),
      infoPanel: document.getElementById('hud-info-panel'),
      infoMode: document.getElementById('info-mode'),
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
    };

    /** @type {boolean} */
    this.infoOpen = false;
    /** @type {number} */
    this.lastHudRefresh = 0;

    this.handleSymmetryClick = () => this.onCycleSymmetry();
    this.handleResetClick = () => this.onReset();
    this.handleLightClick = () => this.onToggleLight();
    this.handleInfoClick = () => this.onToggleInfo();

    this.elements.btnSymmetry?.addEventListener('click', this.handleSymmetryClick);
    this.elements.btnReset?.addEventListener('click', this.handleResetClick);
    this.elements.btnShimmer?.addEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.addEventListener('click', this.handleInfoClick);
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
   * @param {{
   *   mode: string,
   *   width: number,
   *   height: number,
   *   dpr: number,
   *   fps: number,
   *   symmetryOrder: number,
   *   selectedShard: string,
   *   shardSpeed: number,
   *   lastHit: string,
   *   collisionCount: number,
   *   dividedStrings: number,
   *   detectedRatio: string,
   *   activeStrings: number,
   *   totalStrings: number,
   *   input: import('../input/input.js').InputSnapshot,
   * }} state
   */
  update(timestampMs, state) {
    if (!this.infoOpen || timestampMs - this.lastHudRefresh < 100) return;
    this.lastHudRefresh = timestampMs;

    const { elements } = this;
    if (elements.infoMode) elements.infoMode.textContent = state.mode;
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
    this.elements.btnSymmetry?.removeEventListener('click', this.handleSymmetryClick);
    this.elements.btnReset?.removeEventListener('click', this.handleResetClick);
    this.elements.btnShimmer?.removeEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.removeEventListener('click', this.handleInfoClick);
  }
}

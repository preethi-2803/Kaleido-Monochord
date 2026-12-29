/**
 * UI / HUD controller module.
 * Owns DOM bindings for the minimal stained-glass overlay and throttles live readouts.
 */

export class UIManager {
  /**
   * @param {{
   *   onToggleLight?: () => void,
   *   onToggleInfo?: () => void,
   * }} [callbacks]
   */
  constructor(callbacks = {}) {
    this.onToggleLight = callbacks.onToggleLight ?? (() => {});
    this.onToggleInfo = callbacks.onToggleInfo ?? (() => {});

    this.elements = {
      btnShimmer: document.getElementById('btn-shimmer'),
      btnInfo: document.getElementById('btn-info'),
      infoPanel: document.getElementById('hud-info-panel'),
      infoMode: document.getElementById('info-mode'),
      infoViewport: document.getElementById('info-viewport'),
      infoDpr: document.getElementById('info-dpr'),
      infoFps: document.getElementById('info-fps'),
      infoPointer: document.getElementById('info-pointer'),
      infoPolar: document.getElementById('info-polar'),
      infoButtons: document.getElementById('info-buttons'),
      infoKeys: document.getElementById('info-keys'),
      statusText: document.getElementById('status-text'),
    };

    /** @type {boolean} */
    this.infoOpen = false;
    /** @type {number} */
    this.lastHudRefresh = 0;

    this.handleLightClick = () => this.onToggleLight();
    this.handleInfoClick = () => this.onToggleInfo();

    this.elements.btnShimmer?.addEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.addEventListener('click', this.handleInfoClick);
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
   * Sync visibility of the collapsible architecture/diagnostics panel.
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
   *   input: import('../input/input.js').InputSnapshot,
   * }} state
   */
  update(timestampMs, state) {
    if (!this.infoOpen || timestampMs - this.lastHudRefresh < 100) return;
    this.lastHudRefresh = timestampMs;

    const { elements } = this;
    if (elements.infoMode) elements.infoMode.textContent = state.mode;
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
    if (elements.infoButtons) {
      const held = [];
      if (pointer.primaryDown) held.push('Left');
      if (pointer.secondaryDown) held.push('Right');
      elements.infoButtons.textContent = held.length > 0 ? held.join(' + ') : 'None';
    }
    if (elements.infoKeys) {
      elements.infoKeys.textContent = activeKeys.length > 0
        ? activeKeys.slice(0, 3).map((code) => code.replace(/^Key|^Digit/, '')).join(', ')
        : 'None';
    }
  }

  destroy() {
    this.elements.btnShimmer?.removeEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.removeEventListener('click', this.handleInfoClick);
  }
}

/**
 * UI / HUD controller module.
 * Owns DOM bindings for the minimal stained-glass overlay and throttles live readouts.
 */

export class UIManager {
  /**
   * @param {{
   *   onToggleLight?: () => void,
   *   onToggleInfo?: () => void,
   *   onFlipTide?: () => void,
   *   onCycleSymmetry?: () => void,
   *   onReset?: () => void,
   *   onNextPuzzle?: () => void,
   * }} [callbacks]
   */
  constructor(callbacks = {}) {
    this.onToggleLight = callbacks.onToggleLight ?? (() => {});
    this.onToggleInfo = callbacks.onToggleInfo ?? (() => {});
    this.onFlipTide = callbacks.onFlipTide ?? (() => {});
    this.onCycleSymmetry = callbacks.onCycleSymmetry ?? (() => {});
    this.onReset = callbacks.onReset ?? (() => {});
    this.onNextPuzzle = callbacks.onNextPuzzle ?? (() => {});

    this.elements = {
      btnNext: document.getElementById('btn-next'),
      btnTide: document.getElementById('btn-tide'),
      btnSymmetry: document.getElementById('btn-symmetry'),
      btnReset: document.getElementById('btn-reset'),
      btnShimmer: document.getElementById('btn-shimmer'),
      btnInfo: document.getElementById('btn-info'),
      puzzleBadge: document.getElementById('puzzle-badge'),
      puzzleName: document.getElementById('puzzle-name'),
      puzzlePips: document.getElementById('puzzle-pips'),
      puzzleScore: document.getElementById('puzzle-score'),
      infoPanel: document.getElementById('hud-info-panel'),
      infoMode: document.getElementById('info-mode'),
      infoPuzzle: document.getElementById('info-puzzle'),
      infoScore: document.getElementById('info-score'),
      infoTargets: document.getElementById('info-targets'),
      infoAccuracy: document.getElementById('info-accuracy'),
      infoAxis: document.getElementById('info-axis'),
      infoTide: document.getElementById('info-tide'),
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
    /** @type {string} */
    this.lastPuzzleSig = '';
    /** @type {string} */
    this.lastTideState = '';

    this.handleNextClick = () => this.onNextPuzzle();
    this.handleTideClick = () => this.onFlipTide();
    this.handleSymmetryClick = () => this.onCycleSymmetry();
    this.handleResetClick = () => this.onReset();
    this.handleLightClick = () => this.onToggleLight();
    this.handleInfoClick = () => this.onToggleInfo();

    this.elements.btnNext?.addEventListener('click', this.handleNextClick);
    this.elements.btnTide?.addEventListener('click', this.handleTideClick);
    this.elements.btnSymmetry?.addEventListener('click', this.handleSymmetryClick);
    this.elements.btnReset?.addEventListener('click', this.handleResetClick);
    this.elements.btnShimmer?.addEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.addEventListener('click', this.handleInfoClick);
  }

  /**
   * Update tide button label & style only when state changes.
   * @param {'flood' | 'ebb' | 'slack'} state
   * @param {number} strength
   */
  setTideState(state, strength) {
    void strength;
    if (!this.elements.btnTide || state === this.lastTideState) return;
    this.lastTideState = state;
    this.elements.btnTide.dataset.tide = state;
    this.elements.btnTide.textContent = state === 'flood'
      ? 'Flood →'
      : state === 'ebb'
        ? '← Ebb'
        : 'Slack';
  }

  /**
   * Update compact puzzle strip (cached so DOM updates only when values change).
   * @param {{
   *   index: number,
   *   total: number,
   *   name: string,
   *   score: number,
   *   targets: Array<{ locked: boolean, segRatio: string, stringKey: string }>,
   *   solved: boolean,
   *   allComplete: boolean,
   * }} info
   */
  setPuzzleHeader(info) {
    const pipSig = info.targets.map((t) => (t.locked ? '1' : '0')).join('');
    const sig = `${info.index}:${info.score}:${pipSig}:${info.solved}:${info.allComplete}`;
    if (sig === this.lastPuzzleSig) return;
    this.lastPuzzleSig = sig;

    if (this.elements.puzzleBadge) {
      this.elements.puzzleBadge.textContent = `${info.index}/${info.total}`;
    }
    if (this.elements.puzzleName) {
      this.elements.puzzleName.textContent = info.allComplete ? 'Grand Harmony' : info.name;
    }
    if (this.elements.puzzleScore) {
      this.elements.puzzleScore.textContent = `${info.score} pts`;
    }
    if (this.elements.puzzlePips) {
      this.elements.puzzlePips.innerHTML = '';
      for (const target of info.targets) {
        const pip = document.createElement('span');
        pip.className = target.locked ? 'target-pip locked' : 'target-pip';
        pip.title = `String ${target.stringKey}: ${target.segRatio}${target.locked ? ' (Locked)' : ''}`;
        this.elements.puzzlePips.appendChild(pip);
      }
    }
    if (this.elements.btnNext) {
      this.elements.btnNext.hidden = !info.solved;
      this.elements.btnNext.textContent = info.allComplete ? 'Replay' : 'Next';
    }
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
   *   puzzleLabel: string,
   *   score: number,
   *   targetsLocked: string,
   *   accuracy: string,
   *   axisLabel: string,
   *   tideLabel: string,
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
    if (elements.infoPuzzle) elements.infoPuzzle.textContent = state.puzzleLabel;
    if (elements.infoScore) elements.infoScore.textContent = `${state.score} pts`;
    if (elements.infoTargets) elements.infoTargets.textContent = state.targetsLocked;
    if (elements.infoAccuracy) elements.infoAccuracy.textContent = state.accuracy;
    if (elements.infoAxis) elements.infoAxis.textContent = state.axisLabel;
    if (elements.infoTide) elements.infoTide.textContent = state.tideLabel;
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
    this.elements.btnNext?.removeEventListener('click', this.handleNextClick);
    this.elements.btnTide?.removeEventListener('click', this.handleTideClick);
    this.elements.btnSymmetry?.removeEventListener('click', this.handleSymmetryClick);
    this.elements.btnReset?.removeEventListener('click', this.handleResetClick);
    this.elements.btnShimmer?.removeEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.removeEventListener('click', this.handleInfoClick);
  }
}

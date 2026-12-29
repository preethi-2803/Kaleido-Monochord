/**
 * Application entry point for Kaleido Monochord.
 * Bootstraps the canvas, handles responsive resizing, and initializes the scene controller.
 */

import { KaleidoGame } from './core/game.js';

function showFatalError(message) {
  console.error('[Kaleido Monochord]', message);
  const existing = document.getElementById('fatal-error-banner');
  if (existing) {
    existing.textContent = `Unable to start Kaleido Monochord: ${message}`;
    return;
  }
  const banner = document.createElement('div');
  banner.id = 'fatal-error-banner';
  banner.className = 'noscript-banner';
  banner.style.zIndex = '100';
  banner.textContent = `Unable to start Kaleido Monochord: ${message}`;
  document.body?.appendChild(banner);
}

function bootstrap() {
  try {
    const canvas = document.getElementById('game-canvas');
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('Missing #game-canvas element in index.html.');
    }

    const game = new KaleidoGame(canvas);

    const handleResize = () => game.resize();
    window.addEventListener('resize', handleResize);

    // Observe element size changes cleanly (e.g. split-screen / mobile browser UI bars)
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => game.resize())
        : null;
    resizeObserver?.observe(canvas);

    // Clean teardown on page unload
    window.addEventListener(
      'beforeunload',
      () => {
        resizeObserver?.disconnect();
        window.removeEventListener('resize', handleResize);
        game.destroy();
      },
      { once: true }
    );

    // Start scene initialization
    game.init().catch((error) => {
      showFatalError(error?.message ?? String(error));
    });
  } catch (error) {
    showFatalError(error?.message ?? String(error));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}

/**
 * Application entry point for Kaleido Monochord.
 * Bootstraps the canvas, handles responsive resizing, and initializes the scene controller.
 */

import { KaleidoGame } from './core/game.js';

function bootstrap() {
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
    console.error('[Kaleido Monochord] Initialization failed:', error);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}

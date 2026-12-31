import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

(globalThis as unknown as { Phaser?: typeof Phaser }).Phaser = Phaser;

function isPortraitViewport(): boolean {
  return window.innerHeight > window.innerWidth;
}

function wireLandscapeFullscreenButton(): void {
  const btn = document.getElementById('btn-enter-landscape') as HTMLButtonElement | null;
  const note = document.getElementById('landscape-lock-note');
  if (!btn || btn.dataset.bound === '1') return;
  btn.dataset.bound = '1';

  let wantLandscapeLock = false;

  const getFullscreenElement = (): Element | null => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      mozFullScreenElement?: Element | null;
      msFullscreenElement?: Element | null;
    };
    return (
      document.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement ||
      null
    );
  };

  const lockLandscapeOrientation = async (): Promise<boolean> => {
    const orientation = screen.orientation as
      | (ScreenOrientation & { lock?: (orientation: string) => Promise<void> })
      | undefined;
    if (orientation && typeof orientation.lock === 'function') {
      try {
        await orientation.lock('landscape');
        return true;
      } catch {
        try {
          await orientation.lock('landscape-primary');
          return true;
        } catch {
          // Fall through to legacy screen.lockOrientation
        }
      }
    }

    const scr = screen as Screen & {
      lockOrientation?: (o: string | string[]) => boolean;
      mozLockOrientation?: (o: string | string[]) => boolean;
      msLockOrientation?: (o: string | string[]) => boolean;
    };
    const legacyLock = scr.lockOrientation || scr.mozLockOrientation || scr.msLockOrientation;
    if (typeof legacyLock === 'function') {
      try {
        if (legacyLock.call(scr, 'landscape') || legacyLock.call(scr, 'landscape-primary')) {
          return true;
        }
      } catch {
        // Ignore legacy lock failures
      }
    }
    return false;
  };

  const requestFullscreenStrong = async (): Promise<void> => {
    if (getFullscreenElement()) return;
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void;
      mozRequestFullScreen?: () => Promise<void> | void;
      msRequestFullscreen?: () => Promise<void> | void;
    };

    if (typeof docEl.requestFullscreen === 'function') {
      try {
        await docEl.requestFullscreen({ navigationUI: 'hide' });
        return;
      } catch {
        try {
          await docEl.requestFullscreen();
          return;
        } catch {
          // Fall through to vendor prefixes
        }
      }
    }

    if (typeof docEl.webkitRequestFullscreen === 'function') {
      try {
        await docEl.webkitRequestFullscreen({ navigationUI: 'hide' });
        return;
      } catch {
        try {
          await docEl.webkitRequestFullscreen();
          return;
        } catch {
          // Ignore
        }
      }
    }

    if (typeof docEl.mozRequestFullScreen === 'function') {
      try {
        await docEl.mozRequestFullScreen();
        return;
      } catch {
        // Ignore
      }
    }

    if (typeof docEl.msRequestFullscreen === 'function') {
      try {
        await docEl.msRequestFullscreen();
      } catch {
        // Ignore
      }
    }
  };

  const onFullscreenChange = () => {
    if (getFullscreenElement() && (wantLandscapeLock || isPortraitViewport())) {
      void lockLandscapeOrientation();
    }
  };
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);

  btn.addEventListener('click', async () => {
    wantLandscapeLock = true;
    await requestFullscreenStrong();
    await lockLandscapeOrientation();

    // Retry lock shortly after fullscreen settles in case mobile browser animates transition
    window.setTimeout(() => {
      if (isPortraitViewport()) {
        void lockLandscapeOrientation();
      }
    }, 120);

    window.setTimeout(() => {
      if (isPortraitViewport() && note) {
        note.textContent = 'If your browser blocks auto-landscape, turn your phone sideways to play.';
      }
    }, 450);
  });
}

let booted = false;

async function boot(): Promise<void> {
  if (booted) return;
  booted = true;

  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1b261d',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scene: [GameScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
}

function init(): void {
  wireLandscapeFullscreenButton();
  const overlayLandscape = document.getElementById('overlay-landscape');
  const overlayTitle = document.getElementById('overlay-title');

  if (!isPortraitViewport()) {
    overlayLandscape?.classList.remove('visible');
    void boot();
    return;
  }

  // Portrait on launch: show Rotate to Landscape prompt and defer loading Phaser until landscape
  overlayLandscape?.classList.add('visible');
  overlayTitle?.classList.remove('visible');

  const onViewportChange = () => {
    if (!isPortraitViewport()) {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      overlayLandscape?.classList.remove('visible');
      overlayTitle?.classList.add('visible');
      void boot();
    }
  };

  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', onViewportChange);
}

init();

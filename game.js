/* ============================================================================
   BONSAI BOLOMETER — Complete 2D Logic Puzzle Game (10 Levels)
   HTML5 Canvas + Vanilla JavaScript (Zero External Dependencies)
   ============================================================================ */

(() => {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const VIEW_W = 1280;
  const VIEW_H = 720;

  const ARENA = { x: 36, y: 82, w: 1208, h: 586 };

  const STATES = {
    MENU: 'MENU',
    HOW_TO: 'HOW_TO',
    LEVEL_SELECT: 'LEVEL_SELECT',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    VICTORY: 'VICTORY',
    GAME_OVER: 'GAME_OVER',
  };

  // ==========================================================================
  // DOM REFERENCES
  // ==========================================================================
  const ui = {
    hud: document.getElementById('hud'),
    hudLevelTag: document.getElementById('hud-level-tag'),
    hudLevelName: document.getElementById('hud-level-name'),
    hudEnergyText: document.getElementById('hud-energy-text'),
    hudEnergyFill: document.getElementById('hud-energy-fill'),
    hudLeftText: document.getElementById('hud-left-text'),
    hudLeftFill: document.getElementById('hud-left-fill'),
    hudRightText: document.getElementById('hud-right-text'),
    hudRightFill: document.getElementById('hud-right-fill'),
    hudTimerCard: document.getElementById('hud-timer-card'),
    hudTimer: document.getElementById('hud-timer'),
    hudSources: document.getElementById('hud-sources'),
    hudSoundBtn: document.getElementById('hud-sound-btn'),
    hudRestartBtn: document.getElementById('hud-restart-btn'),
    hudPauseBtn: document.getElementById('hud-pause-btn'),
    hudScanBtn: document.getElementById('hud-scan-btn'),
    tutorialBanner: document.getElementById('tutorial-banner'),
    tutorialBadge: document.getElementById('tutorial-badge'),
    tutorialText: document.getElementById('tutorial-text'),
    controlsBar: document.getElementById('controls-bar'),

    menuScreen: document.getElementById('menu-screen'),
    howtoScreen: document.getElementById('howto-screen'),
    levelSelectScreen: document.getElementById('level-select-screen'),
    levelCardsGrid: document.getElementById('level-cards-grid'),
    btnUnlockAll: document.getElementById('btn-unlock-all'),
    pauseScreen: document.getElementById('pause-screen'),
    victoryScreen: document.getElementById('victory-screen'),
    gameoverScreen: document.getElementById('gameover-screen'),

    btnPlay: document.getElementById('btn-play'),
    btnLevels: document.getElementById('btn-levels'),
    btnHowto: document.getElementById('btn-howto'),
    btnMenuSound: document.getElementById('btn-menu-sound'),
    btnHowtoBack: document.getElementById('btn-howto-back'),
    btnLevelsBack: document.getElementById('btn-levels-back'),

    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseSound: document.getElementById('btn-pause-sound'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),

    victoryBadge: document.getElementById('victory-badge'),
    victoryTitle: document.getElementById('victory-title'),
    victoryStars: document.getElementById('victory-stars'),
    victorySubtitle: document.getElementById('victory-subtitle'),
    vicSources: document.getElementById('vic-sources'),
    vicEnergy: document.getElementById('vic-energy'),
    vicTime: document.getElementById('vic-time'),
    vicChutes: document.getElementById('vic-chutes'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnVicReplay: document.getElementById('btn-vic-replay'),
    btnVicMenu: document.getElementById('btn-vic-menu'),

    goReason: document.getElementById('go-reason'),
    goSources: document.getElementById('go-sources'),
    goLeft: document.getElementById('go-left'),
    goRight: document.getElementById('go-right'),
    btnGoRetry: document.getElementById('btn-go-retry'),
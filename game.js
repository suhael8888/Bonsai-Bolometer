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
    btnGoMenu: document.getElementById('btn-go-menu'),
  };

  // ==========================================================================
  // WEB AUDIO SOUND ENGINE
  // ==========================================================================
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, duration, type = 'sine', volume = 0.14, endFreq = null, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    click() {
      this.tone(620, 0.07, 'triangle', 0.11, 440);
    }

    selectSensor() {
      this.tone(520, 0.09, 'sine', 0.12, 740);
    }

    switchValve() {
      this.tone(360, 0.06, 'square', 0.08, 480);
      this.tone(680, 0.09, 'triangle', 0.1, 860, 0.04);
    }

    scanBeam() {
      this.tone(240, 0.28, 'sawtooth', 0.06, 560);
      this.tone(720, 0.24, 'sine', 0.08, 1080, 0.02);
    }

    discoverHeat() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, 0.22, 'sine', 0.13, null, i * 0.06));
    }

    harvestHeat() {
      this.tone(587.33, 0.16, 'triangle', 0.11, 880);
    }

    chuteFill() {
      this.tone(660, 0.12, 'sine', 0.12, 990);
      this.tone(990, 0.16, 'triangle', 0.09, 1320, 0.05);
    }

    chuteOverflow() {
      this.tone(240, 0.14, 'triangle', 0.1, 160);
    }

    knotBlocked() {
      this.tone(155, 0.16, 'sawtooth', 0.11, 78);
      this.tone(110, 0.18, 'triangle', 0.12, 62, 0.03);
    }

    missChamber() {
      this.tone(310, 0.12, 'sine', 0.07, 220);
    }

    victory() {
      const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
      chord.forEach((n, i) => this.tone(n, 0.36, 'triangle', 0.13, null, i * 0.09));
    }

    gameOver() {
      const notes = [330, 277.18, 220, 164.81];
      notes.forEach((n, i) => this.tone(n, 0.28, 'sawtooth', 0.08, null, i * 0.12));
    }
  }

  const sfx = new SoundEngine();

  // ==========================================================================
  // PERSISTENCE (LEVEL UNLOCKS & BEST STARS FOR 10 LEVELS)
  // ==========================================================================
  const STORAGE_KEY = 'bonsai_bolometer_save_10_v1';
  const TOTAL_LEVELS = 10;
  let progress = { unlockedLevel: 1, stars: {} };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.unlockedLevel === 'number') {
          progress.unlockedLevel = Math.max(1, Math.min(TOTAL_LEVELS, parsed.unlockedLevel));
        }
        if (parsed && parsed.stars) {
          for (let i = 1; i <= TOTAL_LEVELS; i++) {
            progress.stars[i] = Number(parsed.stars[i]) || 0;
          }
        }
      }
    } catch (_) {
      // Ignore storage failures
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage failures
    }
  }

  // ==========================================================================
  // CONDUIT & CHAMBER BUILDER HELPERS
  // ==========================================================================
  function makeDiverter(id, x, y, modes, hx, hy) {
    return {
      id,
      x,
      y,
      modes,
      modeIndex: 0,
      sourceWaypoints: [
        { x: hx, y: hy },
        { x: hx, y: Math.min(y - 32, hy + 155) },
        { x, y },
      ],
      paths: {
        LEFT: [
          { x, y },
          { x: Math.min(x, 300), y },
          { x: 195, y: 375 },
          { x: 125, y: 375 },
        ],
        RIGHT: [
          { x, y },
          { x: Math.max(x, 980), y },
          { x: 1085, y: 375 },
          { x: 1155, y: 375 },
        ],
      },
    };
  }

  function makeCrossDiverter(id, x, y, modes, hx, hy) {
    return {
      id,
      x,
      y,
      modes,
      modeIndex: 0,
      sourceWaypoints: [
        { x: hx, y: hy },
        { x: hx, y: Math.min(y - 35, hy + 150) },
        { x, y },
      ],
      paths: {
        LEFT:
          x <= 640
            ? [
                { x, y },
                { x: 240, y },
                { x: 195, y: 375 },
                { x: 125, y: 375 },
              ]
            : [
                { x, y },
                { x: 640, y: 500 },
                { x: 300, y: 500 },
                { x: 195, y: 375 },
                { x: 125, y: 375 },
              ],
        RIGHT:
          x >= 640
            ? [
                { x, y },
                { x: 1040, y },
                { x: 1085, y: 375 },
                { x: 1155, y: 375 },
              ]
            : [
                { x, y },
                { x: 640, y: 500 },
                { x: 980, y: 500 },
                { x: 1085, y: 375 },
                { x: 1155, y: 375 },
              ],
      },
    };
  }

  // ==========================================================================
  // 10 HANDCRAFTED LEVELS
  // ==========================================================================
  const LEVEL_DEFS = [
    // LEVEL 1: Beginner Bonsai Terrace (Tutorial)
    {
      id: 1,
      tag: 'LEVEL 1 / 10',
      name: 'Beginner Bonsai Terrace',
      tier: 'EASY',
      timeLimit: 180,
      energySupply: 100,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 40,
      rightTarget: 40,
      autoSelectFirstSensor: false,
      hint: 'Learn aiming, scanning, and routing detected heat to both chutes.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 545, y: 390, w: 190, h: 220 },
      ],
      chambers: [
        {
          id: 'c1',
          x: 440,
          y: 145,
          w: 400,
          h: 200,
          label: 'ZEN DARK CHAMBER',
          walls: [
            { x1: 440, y1: 145, x2: 840, y2: 145 },
            { x1: 440, y1: 145, x2: 440, y2: 345 },
            { x1: 840, y1: 145, x2: 840, y2: 345 },
            { x1: 440, y1: 345, x2: 495, y2: 345 },
            { x1: 785, y1: 345, x2: 840, y2: 345 },
          ],
          aperture: { x1: 495, x2: 785, y: 345 },
        },
      ],
      sensors: [{ id: 'S1', label: 'Bolometer A', x: 640, y: 555, angle: -Math.PI / 2 - 0.52 }],
      heatSources: [{ id: 'H1', x: 715, y: 235, r: 28, capacity: 120, diverterId: 'D1' }],
      diverters: [
        {
          id: 'D1',
          x: 640,
          y: 425,
          modes: ['LEFT', 'RIGHT'],
          modeIndex: 0,
          sourceWaypoints: [
            { x: 715, y: 235 },
            { x: 715, y: 385 },
            { x: 640, y: 425 },
          ],
          paths: {
            LEFT: [
              { x: 640, y: 425 },
              { x: 350, y: 425 },
              { x: 215, y: 375 },
              { x: 125, y: 375 },
            ],
            RIGHT: [
              { x: 640, y: 425 },
              { x: 930, y: 425 },
              { x: 1065, y: 375 },
              { x: 1155, y: 375 },
            ],
          },
        },
      ],
      branchKnots: [{ x: 505, y: 395, r: 22 }],
      harmlessLeaves: [
        { x: 580, y: 405, r: 34, tone: 0 },
        { x: 750, y: 405, r: 36, tone: 1 },
        { x: 320, y: 210, r: 44, tone: 2 },
        { x: 960, y: 215, r: 46, tone: 0 },
      ],
      bonsaiTrees: [
        { x: 270, y: 225, scale: 1.05, flip: false },
        { x: 1010, y: 230, scale: 1.0, flip: true },
        { x: 260, y: 560, scale: 0.85, flip: false },
        { x: 1020, y: 560, scale: 0.85, flip: true },
      ],
    },

    // LEVEL 2: Dual Canopy Challenge
    {
      id: 2,
      tag: 'LEVEL 2 / 10',
      name: 'Dual Canopy Challenge',
      tier: 'EASY',
      timeLimit: 75,
      energySupply: 120,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 60,
      rightTarget: 60,
      autoSelectFirstSensor: true,
      hint: 'Aim both sensors around the dark branch knots to locate both hidden heat sources!',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 255, y: 400, w: 170, h: 205 },
        { x: 855, y: 400, w: 170, h: 205 },
        { x: 350, y: 425, w: 580, h: 96 },
      ],
      chambers: [
        {
          id: 'chamber-west',
          x: 230,
          y: 135,
          w: 340,
          h: 215,
          label: 'WEST CHAMBER',
          walls: [
            { x1: 230, y1: 135, x2: 570, y2: 135 },
            { x1: 230, y1: 135, x2: 230, y2: 350 },
            { x1: 230, y1: 350, x2: 278, y2: 350 },
            { x1: 522, y1: 350, x2: 570, y2: 350 },
            { x1: 570, y1: 135, x2: 570, y2: 205 },
            { x1: 570, y1: 285, x2: 570, y2: 350 },
          ],
          aperture: { x1: 278, x2: 522, y: 350 },
        },
        {
          id: 'chamber-east',
          x: 710,
          y: 135,
          w: 340,
          h: 215,
          label: 'EAST CHAMBER',
          walls: [
            { x1: 710, y1: 135, x2: 1050, y2: 135 },
            { x1: 1050, y1: 135, x2: 1050, y2: 350 },
            { x1: 710, y1: 350, x2: 758, y2: 350 },
            { x1: 1002, y1: 350, x2: 1050, y2: 350 },
            { x1: 710, y1: 135, x2: 710, y2: 205 },
            { x1: 710, y1: 285, x2: 710, y2: 350 },
          ],
          aperture: { x1: 758, x2: 1002, y: 350 },
        },
        {
          id: 'chamber-bridge',
          x: 570,
          y: 205,
          w: 140,
          h: 80,
          label: '',
          walls: [
            { x1: 570, y1: 205, x2: 710, y2: 205 },
            { x1: 570, y1: 285, x2: 710, y2: 285 },
          ],
          aperture: null,
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 340, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'East Sensor', x: 940, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 475, y: 215, r: 26, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 805, y: 225, r: 26, capacity: 80, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 440, 445, ['LEFT', 'SPLIT', 'RIGHT'], 475, 215),
        makeCrossDiverter('D2', 840, 445, ['RIGHT', 'SPLIT', 'LEFT'], 805, 225),
      ],
      branchKnots: [
        { x: 340, y: 425, r: 26 },
        { x: 485, y: 365, r: 24 },
        { x: 305, y: 265, r: 22 },
        { x: 940, y: 425, r: 26 },
        { x: 795, y: 365, r: 24 },
        { x: 975, y: 270, r: 22 },
        { x: 640, y: 245, r: 24 },
      ],
      harmlessLeaves: [
        { x: 255, y: 455, r: 30, tone: 0 },
        { x: 565, y: 468, r: 34, tone: 1 },
        { x: 715, y: 468, r: 34, tone: 2 },
        { x: 1025, y: 455, r: 30, tone: 0 },
        { x: 640, y: 150, r: 36, tone: 1 },
      ],
      bonsaiTrees: [
        { x: 170, y: 200, scale: 0.9, flip: false },
        { x: 1110, y: 200, scale: 0.9, flip: true },
        { x: 640, y: 585, scale: 0.85, flip: false },
      ],
    },

    // LEVEL 3: Asymmetrical Stone Lantern (40 Left / 80 Right)
    {
      id: 3,
      tag: 'LEVEL 3 / 10',
      name: 'Stone Lantern Balance',
      tier: 'MEDIUM',
      timeLimit: 85,
      energySupply: 120,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 40,
      rightTarget: 80,
      autoSelectFirstSensor: true,
      hint: 'Asymmetric demand (40 Left / 80 Right)! Use SPLIT or redirect one valve Right.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 295, y: 400, w: 690, h: 205 },
      ],
      chambers: [
        {
          id: 'chamber-main',
          x: 330,
          y: 130,
          w: 620,
          h: 210,
          label: 'LANTERN PAVILION',
          walls: [
            { x1: 330, y1: 130, x2: 950, y2: 130 },
            { x1: 330, y1: 130, x2: 330, y2: 340 },
            { x1: 950, y1: 130, x2: 950, y2: 340 },
            { x1: 330, y1: 340, x2: 375, y2: 340 },
            { x1: 595, y1: 340, x2: 685, y2: 340 },
            { x1: 905, y1: 340, x2: 950, y2: 340 },
            { x1: 640, y1: 130, x2: 640, y2: 265 },
          ],
          aperture: { x1: 375, x2: 905, y: 340 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 380, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'East Sensor', x: 900, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 470, y: 205, r: 26, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 810, y: 205, r: 26, capacity: 100, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 460, 445, ['LEFT', 'SPLIT', 'RIGHT'], 470, 205),
        makeCrossDiverter('D2', 820, 445, ['RIGHT', 'SPLIT', 'LEFT'], 810, 205),
      ],
      branchKnots: [
        { x: 380, y: 425, r: 24 },
        { x: 900, y: 425, r: 24 },
        { x: 540, y: 375, r: 22 },
        { x: 740, y: 375, r: 22 },
      ],
      harmlessLeaves: [
        { x: 640, y: 410, r: 40, tone: 0 },
        { x: 265, y: 230, r: 38, tone: 2 },
        { x: 1015, y: 230, r: 38, tone: 1 },
      ],
      bonsaiTrees: [
        { x: 220, y: 210, scale: 0.95, flip: false },
        { x: 1060, y: 210, scale: 0.95, flip: true },
        { x: 640, y: 580, scale: 0.9, flip: false },
      ],
    },

    // LEVEL 4: Winding Root Labyrinth (Staggered Chambers)
    {
      id: 4,
      tag: 'LEVEL 4 / 10',
      name: 'Winding Root Labyrinth',
      tier: 'MEDIUM',
      timeLimit: 85,
      energySupply: 130,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 60,
      rightTarget: 60,
      autoSelectFirstSensor: true,
      hint: 'Staggered chambers! Aim S1 up-left and S2 up-right between the root knots.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 380, y: 410, w: 520, h: 195 },
      ],
      chambers: [
        {
          id: 'c-ul',
          x: 235,
          y: 120,
          w: 320,
          h: 195,
          label: 'UPPER WEST CHAMBER',
          walls: [
            { x1: 235, y1: 120, x2: 555, y2: 120 },
            { x1: 235, y1: 120, x2: 235, y2: 315 },
            { x1: 555, y1: 120, x2: 555, y2: 315 },
            { x1: 235, y1: 315, x2: 295, y2: 315 },
            { x1: 500, y1: 315, x2: 555, y2: 315 },
          ],
          aperture: { x1: 295, x2: 500, y: 315 },
        },
        {
          id: 'c-lr',
          x: 725,
          y: 165,
          w: 320,
          h: 195,
          label: 'LOWER EAST CHAMBER',
          walls: [
            { x1: 725, y1: 165, x2: 1045, y2: 165 },
            { x1: 725, y1: 165, x2: 725, y2: 360 },
            { x1: 1045, y1: 165, x2: 1045, y2: 360 },
            { x1: 725, y1: 360, x2: 785, y2: 360 },
            { x1: 990, y1: 360, x2: 1045, y2: 360 },
          ],
          aperture: { x1: 785, x2: 990, y: 360 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'Left Deck Sensor', x: 485, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'Right Deck Sensor', x: 795, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 340, y: 195, r: 25, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 945, y: 245, r: 25, capacity: 80, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 420, 445, ['LEFT', 'SPLIT', 'RIGHT'], 340, 195),
        makeCrossDiverter('D2', 860, 445, ['RIGHT', 'SPLIT', 'LEFT'], 945, 245),
      ],
      branchKnots: [
        { x: 485, y: 425, r: 25 },
        { x: 795, y: 425, r: 25 },
        { x: 350, y: 410, r: 22 },
        { x: 930, y: 410, r: 22 },
        { x: 640, y: 250, r: 26 },
      ],
      harmlessLeaves: [
        { x: 640, y: 475, r: 38, tone: 1 },
        { x: 635, y: 155, r: 35, tone: 0 },
      ],
      bonsaiTrees: [
        { x: 175, y: 220, scale: 0.9, flip: false },
        { x: 1105, y: 220, scale: 0.9, flip: true },
        { x: 295, y: 565, scale: 0.85, flip: false },
        { x: 985, y: 565, scale: 0.85, flip: true },
      ],
    },

    // LEVEL 5: Twin Baffle Sanctuary (Offset Apertures + 80 / 60)
    {
      id: 5,
      tag: 'LEVEL 5 / 10',
      name: 'Twin Baffle Sanctuary',
      tier: 'MEDIUM',
      timeLimit: 85,
      energySupply: 130,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 80,
      rightTarget: 60,
      autoSelectFirstSensor: true,
      hint: 'Only the outer apertures are open! Thread steep diagonal rays to reach 80 Left / 60 Right.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 355, y: 410, w: 570, h: 195 },
      ],
      chambers: [
        {
          id: 'c-w5',
          x: 225,
          y: 130,
          w: 345,
          h: 215,
          label: 'WEST BAFFLE',
          walls: [
            { x1: 225, y1: 130, x2: 570, y2: 130 },
            { x1: 225, y1: 130, x2: 225, y2: 345 },
            { x1: 570, y1: 130, x2: 570, y2: 345 },
            { x1: 225, y1: 345, x2: 270, y2: 345 },
            { x1: 425, y1: 345, x2: 570, y2: 345 },
          ],
          aperture: { x1: 270, x2: 425, y: 345 },
        },
        {
          id: 'c-e5',
          x: 710,
          y: 130,
          w: 345,
          h: 215,
          label: 'EAST BAFFLE',
          walls: [
            { x1: 710, y1: 130, x2: 1055, y2: 130 },
            { x1: 710, y1: 130, x2: 710, y2: 345 },
            { x1: 1055, y1: 130, x2: 1055, y2: 345 },
            { x1: 710, y1: 345, x2: 855, y2: 345 },
            { x1: 1010, y1: 345, x2: 1055, y2: 345 },
          ],
          aperture: { x1: 855, x2: 1010, y: 345 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 465, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'East Sensor', x: 815, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 295, y: 205, r: 25, capacity: 100, diverterId: 'D1' },
        { id: 'H2', x: 985, y: 205, r: 25, capacity: 80, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 400, 445, ['LEFT', 'SPLIT', 'RIGHT'], 295, 205),
        makeCrossDiverter('D2', 880, 445, ['RIGHT', 'SPLIT', 'LEFT'], 985, 205),
      ],
      branchKnots: [
        { x: 465, y: 425, r: 24 },
        { x: 815, y: 425, r: 24 },
        { x: 310, y: 380, r: 21 },
        { x: 970, y: 380, r: 21 },
        { x: 505, y: 225, r: 24 },
        { x: 775, y: 225, r: 24 },
      ],
      harmlessLeaves: [
        { x: 640, y: 240, r: 42, tone: 0 },
        { x: 640, y: 475, r: 34, tone: 2 },
      ],
      bonsaiTrees: [
        { x: 165, y: 210, scale: 0.9, flip: false },
        { x: 1115, y: 210, scale: 0.9, flip: true },
      ],
    },

    // LEVEL 6: Three-Source Koi Pavilion (3 Chambers, 3 Sensors, 3 Diverters!)
    {
      id: 6,
      tag: 'LEVEL 6 / 10',
      name: 'Koi Pavilion Triad',
      tier: 'CHALLENGE',
      timeLimit: 95,
      energySupply: 150,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 80,
      rightTarget: 80,
      autoSelectFirstSensor: true,
      hint: 'Three chambers & three sensors! Discover all 3 heat sources and route 80 to each chute.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 225, y: 410, w: 830, h: 195 },
      ],
      chambers: [
        {
          id: 'c6-w',
          x: 210,
          y: 130,
          w: 250,
          h: 205,
          label: 'WEST',
          walls: [
            { x1: 210, y1: 130, x2: 460, y2: 130 },
            { x1: 210, y1: 130, x2: 210, y2: 335 },
            { x1: 460, y1: 130, x2: 460, y2: 335 },
            { x1: 210, y1: 335, x2: 250, y2: 335 },
            { x1: 420, y1: 335, x2: 460, y2: 335 },
          ],
          aperture: { x1: 250, x2: 420, y: 335 },
        },
        {
          id: 'c6-c',
          x: 515,
          y: 130,
          w: 250,
          h: 205,
          label: 'CENTER',
          walls: [
            { x1: 515, y1: 130, x2: 765, y2: 130 },
            { x1: 515, y1: 130, x2: 515, y2: 335 },
            { x1: 765, y1: 130, x2: 765, y2: 335 },
            { x1: 515, y1: 335, x2: 555, y2: 335 },
            { x1: 725, y1: 335, x2: 765, y2: 335 },
          ],
          aperture: { x1: 555, x2: 725, y: 335 },
        },
        {
          id: 'c6-e',
          x: 820,
          y: 130,
          w: 250,
          h: 205,
          label: 'EAST',
          walls: [
            { x1: 820, y1: 130, x2: 1070, y2: 130 },
            { x1: 820, y1: 130, x2: 820, y2: 335 },
            { x1: 1070, y1: 130, x2: 1070, y2: 335 },
            { x1: 820, y1: 335, x2: 860, y2: 335 },
            { x1: 1030, y1: 335, x2: 1070, y2: 335 },
          ],
          aperture: { x1: 860, x2: 1030, y: 335 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 295, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'Center Sensor', x: 640, y: 560, angle: -Math.PI / 2 },
        { id: 'S3', label: 'East Sensor', x: 985, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 375, y: 200, r: 24, capacity: 60, diverterId: 'D1' },
        { id: 'H2', x: 580, y: 195, r: 24, capacity: 60, diverterId: 'D2' },
        { id: 'H3', x: 905, y: 200, r: 24, capacity: 60, diverterId: 'D3' },
      ],
      diverters: [
        makeCrossDiverter('D1', 395, 445, ['LEFT', 'SPLIT', 'RIGHT'], 375, 200),
        makeCrossDiverter('D2', 640, 445, ['SPLIT', 'LEFT', 'RIGHT'], 580, 195),
        makeCrossDiverter('D3', 885, 445, ['RIGHT', 'SPLIT', 'LEFT'], 905, 200),
      ],
      branchKnots: [
        { x: 295, y: 425, r: 23 },
        { x: 640, y: 400, r: 22 },
        { x: 985, y: 425, r: 23 },
        { x: 270, y: 245, r: 20 },
        { x: 705, y: 245, r: 20 },
        { x: 1010, y: 245, r: 20 },
      ],
      harmlessLeaves: [
        { x: 488, y: 220, r: 30, tone: 0 },
        { x: 792, y: 220, r: 30, tone: 1 },
      ],
      bonsaiTrees: [
        { x: 160, y: 205, scale: 0.85, flip: false },
        { x: 1120, y: 205, scale: 0.85, flip: true },
      ],
    },

    // LEVEL 7: Cross-Beam Dojo (X-Crossed Trajectories)
    {
      id: 7,
      tag: 'LEVEL 7 / 10',
      name: 'Cross-Beam Dojo',
      tier: 'CHALLENGE',
      timeLimit: 90,
      energySupply: 140,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 80,
      rightTarget: 80,
      autoSelectFirstSensor: true,
      hint: 'Cross your beams in an X! S1 on the right targets West Chamber; S2 targets East Chamber.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 320, y: 410, w: 640, h: 195 },
      ],
      chambers: [
        {
          id: 'c7-w',
          x: 230,
          y: 130,
          w: 320,
          h: 205,
          label: 'WEST DOJO',
          walls: [
            { x1: 230, y1: 130, x2: 550, y2: 130 },
            { x1: 230, y1: 130, x2: 230, y2: 335 },
            { x1: 550, y1: 130, x2: 550, y2: 335 },
            { x1: 230, y1: 335, x2: 350, y2: 335 },
            { x1: 510, y1: 335, x2: 550, y2: 335 },
          ],
          aperture: { x1: 350, x2: 510, y: 335 },
        },
        {
          id: 'c7-e',
          x: 730,
          y: 130,
          w: 320,
          h: 205,
          label: 'EAST DOJO',
          walls: [
            { x1: 730, y1: 130, x2: 1050, y2: 130 },
            { x1: 730, y1: 130, x2: 730, y2: 335 },
            { x1: 1050, y1: 130, x2: 1050, y2: 335 },
            { x1: 730, y1: 335, x2: 770, y2: 335 },
            { x1: 930, y1: 335, x2: 1050, y2: 335 },
          ],
          aperture: { x1: 770, x2: 930, y: 335 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'Cross Sensor A', x: 760, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'Cross Sensor B', x: 520, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 335, y: 205, r: 26, capacity: 100, diverterId: 'D1' },
        { id: 'H2', x: 945, y: 205, r: 26, capacity: 100, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 390, 445, ['LEFT', 'SPLIT', 'RIGHT'], 335, 205),
        makeCrossDiverter('D2', 890, 445, ['RIGHT', 'SPLIT', 'LEFT'], 945, 205),
      ],
      branchKnots: [
        { x: 760, y: 425, r: 24 },
        { x: 520, y: 425, r: 24 },
        { x: 640, y: 270, r: 25 },
        { x: 270, y: 270, r: 22 },
        { x: 1010, y: 270, r: 22 },
      ],
      harmlessLeaves: [
        { x: 640, y: 470, r: 32, tone: 1 },
        { x: 640, y: 170, r: 38, tone: 0 },
      ],
      bonsaiTrees: [
        { x: 170, y: 210, scale: 0.9, flip: false },
        { x: 1110, y: 210, scale: 0.9, flip: true },
        { x: 270, y: 560, scale: 0.85, flip: false },
        { x: 1010, y: 560, scale: 0.85, flip: true },
      ],
    },

    // LEVEL 8: Narrow Canopy Slits (Tight Corridors + 60 / 100)
    {
      id: 8,
      tag: 'LEVEL 8 / 10',
      name: 'Narrow Canopy Slits',
      tier: 'HARD',
      timeLimit: 85,
      energySupply: 140,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 60,
      rightTarget: 100,
      autoSelectFirstSensor: true,
      hint: 'Tight slit apertures & knot corridors! Balance 60 Left / 100 Right.',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 250, y: 410, w: 780, h: 195 },
      ],
      chambers: [
        {
          id: 'c8-w',
          x: 230,
          y: 125,
          w: 330,
          h: 215,
          label: 'WEST SLIT',
          walls: [
            { x1: 230, y1: 125, x2: 560, y2: 125 },
            { x1: 230, y1: 125, x2: 230, y2: 340 },
            { x1: 560, y1: 125, x2: 560, y2: 340 },
            { x1: 230, y1: 340, x2: 360, y2: 340 },
            { x1: 455, y1: 340, x2: 560, y2: 340 },
          ],
          aperture: { x1: 360, x2: 455, y: 340 },
        },
        {
          id: 'c8-e',
          x: 720,
          y: 125,
          w: 330,
          h: 215,
          label: 'EAST SLIT',
          walls: [
            { x1: 720, y1: 125, x2: 1050, y2: 125 },
            { x1: 720, y1: 125, x2: 720, y2: 340 },
            { x1: 1050, y1: 125, x2: 1050, y2: 340 },
            { x1: 720, y1: 340, x2: 825, y2: 340 },
            { x1: 920, y1: 340, x2: 1050, y2: 340 },
          ],
          aperture: { x1: 825, x2: 920, y: 340 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 315, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'East Sensor', x: 965, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 470, y: 190, r: 23, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 810, y: 190, r: 23, capacity: 100, diverterId: 'D2' },
      ],
      diverters: [
        makeCrossDiverter('D1', 435, 445, ['LEFT', 'SPLIT', 'RIGHT'], 470, 190),
        makeCrossDiverter('D2', 845, 445, ['RIGHT', 'SPLIT', 'LEFT'], 810, 190),
      ],
      branchKnots: [
        { x: 315, y: 425, r: 25 },
        { x: 465, y: 380, r: 22 },
        { x: 335, y: 265, r: 22 },
        { x: 965, y: 425, r: 25 },
        { x: 815, y: 380, r: 22 },
        { x: 945, y: 265, r: 22 },
      ],
      harmlessLeaves: [
        { x: 640, y: 245, r: 44, tone: 2 },
        { x: 640, y: 485, r: 35, tone: 0 },
      ],
      bonsaiTrees: [
        { x: 168, y: 205, scale: 0.9, flip: false },
        { x: 1112, y: 205, scale: 0.9, flip: true },
        { x: 640, y: 585, scale: 0.85, flip: false },
      ],
    },

    // LEVEL 9: Triple Prism Triad (3 Chambers + Asymmetric 100 / 80)
    {
      id: 9,
      tag: 'LEVEL 9 / 10',
      name: 'Triple Prism Triad',
      tier: 'HARD',
      timeLimit: 90,
      energySupply: 160,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 100,
      rightTarget: 80,
      autoSelectFirstSensor: true,
      hint: 'Navigate knot gauntlets in all 3 chambers to supply 100 Left / 80 Right!',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 225, y: 410, w: 830, h: 195 },
      ],
      chambers: [
        {
          id: 'c9-w',
          x: 210,
          y: 125,
          w: 250,
          h: 210,
          label: 'WEST PRISM',
          walls: [
            { x1: 210, y1: 125, x2: 460, y2: 125 },
            { x1: 210, y1: 125, x2: 210, y2: 335 },
            { x1: 460, y1: 125, x2: 460, y2: 335 },
            { x1: 210, y1: 335, x2: 300, y2: 335 },
            { x1: 420, y1: 335, x2: 460, y2: 335 },
          ],
          aperture: { x1: 300, x2: 420, y: 335 },
        },
        {
          id: 'c9-c',
          x: 515,
          y: 125,
          w: 250,
          h: 210,
          label: 'CENTER PRISM',
          walls: [
            { x1: 515, y1: 125, x2: 765, y2: 125 },
            { x1: 515, y1: 125, x2: 515, y2: 335 },
            { x1: 765, y1: 125, x2: 765, y2: 335 },
            { x1: 515, y1: 335, x2: 560, y2: 335 },
            { x1: 680, y1: 335, x2: 765, y2: 335 },
          ],
          aperture: { x1: 560, x2: 680, y: 335 },
        },
        {
          id: 'c9-e',
          x: 820,
          y: 125,
          w: 250,
          h: 210,
          label: 'EAST PRISM',
          walls: [
            { x1: 820, y1: 125, x2: 1070, y2: 125 },
            { x1: 820, y1: 125, x2: 820, y2: 335 },
            { x1: 1070, y1: 125, x2: 1070, y2: 335 },
            { x1: 820, y1: 335, x2: 860, y2: 335 },
            { x1: 980, y1: 335, x2: 1070, y2: 335 },
          ],
          aperture: { x1: 860, x2: 980, y: 335 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Sensor', x: 285, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'Center Sensor', x: 640, y: 565, angle: -Math.PI / 2 },
        { id: 'S3', label: 'East Sensor', x: 995, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 405, y: 190, r: 23, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 580, y: 195, r: 23, capacity: 80, diverterId: 'D2' },
        { id: 'H3', x: 875, y: 190, r: 23, capacity: 80, diverterId: 'D3' },
      ],
      diverters: [
        makeCrossDiverter('D1', 395, 445, ['LEFT', 'SPLIT', 'RIGHT'], 405, 190),
        makeCrossDiverter('D2', 640, 445, ['LEFT', 'SPLIT', 'RIGHT'], 580, 195),
        makeCrossDiverter('D3', 885, 445, ['RIGHT', 'SPLIT', 'LEFT'], 875, 190),
      ],
      branchKnots: [
        { x: 285, y: 425, r: 24 },
        { x: 640, y: 405, r: 21 },
        { x: 995, y: 425, r: 24 },
        { x: 430, y: 375, r: 20 },
        { x: 850, y: 375, r: 20 },
        { x: 260, y: 240, r: 21 },
        { x: 705, y: 235, r: 21 },
        { x: 1020, y: 240, r: 21 },
      ],
      harmlessLeaves: [
        { x: 488, y: 225, r: 30, tone: 1 },
        { x: 792, y: 225, r: 30, tone: 0 },
      ],
      bonsaiTrees: [
        { x: 162, y: 205, scale: 0.85, flip: false },
        { x: 1118, y: 205, scale: 0.85, flip: true },
      ],
    },

    // LEVEL 10: Grand Master Bolometer (Final Gauntlet, 100 Left / 100 Right)
    {
      id: 10,
      tag: 'LEVEL 10 / 10',
      name: 'Grand Master Bolometer',
      tier: 'HARD',
      timeLimit: 95,
      energySupply: 170,
      scanCost: 10,
      harvestAmount: 20,
      leftTarget: 100,
      rightTarget: 100,
      autoSelectFirstSensor: true,
      hint: 'Final Test! Thread all 3 baffled chambers and balance 100 energy into both chutes!',
      chutes: {
        left: { x: 125, y: 375, label: 'LEFT CHUTE' },
        right: { x: 1155, y: 375, label: 'RIGHT CHUTE' },
      },
      decks: [
        { x: 110, y: 340, w: 1060, h: 70 },
        { x: 220, y: 410, w: 840, h: 195 },
      ],
      chambers: [
        {
          id: 'c10-w',
          x: 205,
          y: 120,
          w: 260,
          h: 215,
          label: 'MASTER WEST',
          walls: [
            { x1: 205, y1: 120, x2: 465, y2: 120 },
            { x1: 205, y1: 120, x2: 205, y2: 335 },
            { x1: 465, y1: 120, x2: 465, y2: 335 },
            { x1: 205, y1: 335, x2: 315, y2: 335 },
            { x1: 425, y1: 335, x2: 465, y2: 335 },
          ],
          aperture: { x1: 315, x2: 425, y: 335 },
        },
        {
          id: 'c10-c',
          x: 510,
          y: 120,
          w: 260,
          h: 215,
          label: 'SANCTUM CORE',
          walls: [
            { x1: 510, y1: 120, x2: 770, y2: 120 },
            { x1: 510, y1: 120, x2: 510, y2: 335 },
            { x1: 770, y1: 120, x2: 770, y2: 335 },
            { x1: 510, y1: 335, x2: 615, y2: 335 },
            { x1: 725, y1: 335, x2: 770, y2: 335 },
          ],
          aperture: { x1: 615, x2: 725, y: 335 },
        },
        {
          id: 'c10-e',
          x: 815,
          y: 120,
          w: 260,
          h: 215,
          label: 'MASTER EAST',
          walls: [
            { x1: 815, y1: 120, x2: 1075, y2: 120 },
            { x1: 815, y1: 120, x2: 815, y2: 335 },
            { x1: 1075, y1: 120, x2: 1075, y2: 335 },
            { x1: 815, y1: 335, x2: 855, y2: 335 },
            { x1: 965, y1: 335, x2: 1075, y2: 335 },
          ],
          aperture: { x1: 855, x2: 965, y: 335 },
        },
      ],
      sensors: [
        { id: 'S1', label: 'West Master', x: 290, y: 555, angle: -Math.PI / 2 },
        { id: 'S2', label: 'Core Master', x: 640, y: 565, angle: -Math.PI / 2 },
        { id: 'S3', label: 'East Master', x: 990, y: 555, angle: -Math.PI / 2 },
      ],
      heatSources: [
        { id: 'H1', x: 420, y: 185, r: 22, capacity: 80, diverterId: 'D1' },
        { id: 'H2', x: 700, y: 185, r: 22, capacity: 80, diverterId: 'D2' },
        { id: 'H3', x: 860, y: 185, r: 22, capacity: 80, diverterId: 'D3' },
      ],
      diverters: [
        makeCrossDiverter('D1', 395, 445, ['LEFT', 'SPLIT', 'RIGHT'], 420, 185),
        makeCrossDiverter('D2', 640, 445, ['SPLIT', 'LEFT', 'RIGHT'], 700, 185),
        makeCrossDiverter('D3', 885, 445, ['RIGHT', 'SPLIT', 'LEFT'], 860, 185),
      ],
      branchKnots: [
        { x: 290, y: 425, r: 24 },
        { x: 640, y: 405, r: 21 },
        { x: 990, y: 425, r: 24 },
        { x: 435, y: 375, r: 20 },
        { x: 845, y: 375, r: 20 },
        { x: 255, y: 235, r: 21 },
        { x: 565, y: 230, r: 21 },
        { x: 1025, y: 235, r: 21 },
      ],
      harmlessLeaves: [
        { x: 488, y: 225, r: 30, tone: 0 },
        { x: 792, y: 225, r: 30, tone: 2 },
      ],
      bonsaiTrees: [
        { x: 160, y: 200, scale: 0.85, flip: false },
        { x: 1120, y: 200, scale: 0.85, flip: true },
      ],
    },
  ];

  // ==========================================================================
  // GAME STATE
  // ==========================================================================
  let gameState = STATES.MENU;
  let currentLevelIdx = 0;
  let level = null;

  const keysDown = new Set();
  const mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false };
  let isDraggingAim = false;
  let hoverTarget = null;
  let menuTime = 0;

  const ambientLeaves = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 137) % VIEW_W,
    y: (i * 89) % VIEW_H,
    vx: 14 + (i % 5) * 5,
    vy: 12 + (i % 4) * 4,
    size: 4 + (i % 4) * 1.5,
    rot: i * 0.7,
    rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.4),
    isSakura: i % 3 === 0,
  }));

  // ==========================================================================
  // GEOMETRY & RAYCASTING HELPERS
  // ==========================================================================
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-7) return null;
    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;
    if (t >= 0.5 && u >= 0 && u <= 1) {
      return t;
    }
    return null;
  }

  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    if (t1 >= 0.5) return t1;
    if (t2 >= 0.5) return t2;
    return null;
  }

  function castSensorRay(sensor) {
    const dx = Math.cos(sensor.angle);
    const dy = Math.sin(sensor.angle);
    const ox = sensor.x;
    const oy = sensor.y;

    let minT = 1600;
    let hitType = 'bound';
    let hitObj = null;

    const bounds = [
      { x1: ARENA.x, y1: ARENA.y, x2: ARENA.x + ARENA.w, y2: ARENA.y },
      { x1: ARENA.x + ARENA.w, y1: ARENA.y, x2: ARENA.x + ARENA.w, y2: ARENA.y + ARENA.h },
      { x1: ARENA.x + ARENA.w, y1: ARENA.y + ARENA.h, x2: ARENA.x, y2: ARENA.y + ARENA.h },
      { x1: ARENA.x, y1: ARENA.y + ARENA.h, x2: ARENA.x, y2: ARENA.y },
    ];
    for (const seg of bounds) {
      const t = raySegmentIntersect(ox, oy, dx, dy, seg.x1, seg.y1, seg.x2, seg.y2);
      if (t !== null && t < minT) {
        minT = t;
        hitType = 'bound';
        hitObj = null;
      }
    }

    for (const ch of level.chambers) {
      for (const w of ch.walls) {
        const t = raySegmentIntersect(ox, oy, dx, dy, w.x1, w.y1, w.x2, w.y2);
        if (t !== null && t < minT) {
          minT = t;
          hitType = 'wall';
          hitObj = ch;
        }
      }
    }

    for (const knot of level.branchKnots) {
      const t = rayCircleIntersect(ox, oy, dx, dy, knot.x, knot.y, knot.r);
      if (t !== null && t < minT) {
        minT = t;
        hitType = 'knot';
        hitObj = knot;
      }
    }

    for (const hs of level.heatSources) {
      const t = rayCircleIntersect(ox, oy, dx, dy, hs.x, hs.y, hs.r);
      if (t !== null && t < minT) {
        minT = t;
        hitType = 'heat';
        hitObj = hs;
      }
    }

    const hitX = ox + dx * minT;
    const hitY = oy + dy * minT;

    const brushedLeaves = [];
    for (const lf of level.harmlessLeaves) {
      if (distPointToSegment(lf.x, lf.y, ox, oy, hitX, hitY) <= lf.r) {
        brushedLeaves.push(lf);
      }
    }

    return { ox, oy, hitX, hitY, dist: minT, hitType, hitObj, brushedLeaves };
  }

  // ==========================================================================
  // LEVEL INITIALIZATION & STATE TRANSITIONS
  // ==========================================================================
  function loadLevel(idx) {
    currentLevelIdx = clamp(idx, 0, LEVEL_DEFS.length - 1);
    const def = LEVEL_DEFS[currentLevelIdx];

    level = {
      def,
      id: def.id,
      timeRemaining: def.timeLimit,
      energySupply: def.energySupply,
      maxEnergy: def.energySupply,
      scanCost: def.scanCost,
      harvestAmount: def.harvestAmount,
      chutes: {
        left: { ...def.chutes.left, current: 0, target: def.leftTarget, pulse: 0 },
        right: { ...def.chutes.right, current: 0, target: def.rightTarget, pulse: 0 },
      },
      decks: def.decks.map((d) => ({ ...d })),
      chambers: def.chambers.map((c) => ({
        ...c,
        walls: c.walls.map((w) => ({ ...w })),
      })),
      sensors: def.sensors.map((s) => ({
        ...s,
        cooldown: 0,
        recoil: 0,
        aimedTouched: false,
      })),
      selectedSensorId: def.autoSelectFirstSensor ? def.sensors[0].id : null,
      heatSources: def.heatSources.map((h) => ({
        ...h,
        discovered: false,
        heatRemaining: h.capacity,
        pulse: 0,
        discoverFlash: 0,
      })),
      diverters: def.diverters.map((d) => ({
        ...d,
        modeIndex: 0,
        spinAnim: 0,
      })),
      branchKnots: def.branchKnots.map((k) => ({ ...k, hitFlash: 0 })),
      harmlessLeaves: def.harmlessLeaves.map((l) => ({ ...l, swayFlash: 0 })),
      bonsaiTrees: def.bonsaiTrees.map((t) => ({ ...t })),
      activeBeams: [],
      orbs: [],
      particles: [],
      floatingTexts: [],
      elapsed: 0,
      ended: false,
    };

    keysDown.clear();
    isDraggingAim = false;
    setGameState(STATES.PLAYING);
    updateHUD();
    updateTutorialBanner();
  }

  function setGameState(nextState) {
    gameState = nextState;

    const showHUD =
      nextState === STATES.PLAYING ||
      nextState === STATES.PAUSED ||
      nextState === STATES.VICTORY ||
      nextState === STATES.GAME_OVER;

    ui.hud.classList.toggle('hidden', !showHUD);
    ui.controlsBar.classList.toggle('hidden', nextState !== STATES.PLAYING);
    ui.tutorialBanner.classList.toggle('hidden', nextState !== STATES.PLAYING);

    ui.menuScreen.classList.toggle('hidden', nextState !== STATES.MENU);
    ui.howtoScreen.classList.toggle('hidden', nextState !== STATES.HOW_TO);
    ui.levelSelectScreen.classList.toggle('hidden', nextState !== STATES.LEVEL_SELECT);
    ui.pauseScreen.classList.toggle('hidden', nextState !== STATES.PAUSED);
    ui.victoryScreen.classList.toggle('hidden', nextState !== STATES.VICTORY);
    ui.gameoverScreen.classList.toggle('hidden', nextState !== STATES.GAME_OVER);

    if (nextState === STATES.LEVEL_SELECT) {
      refreshLevelSelectUI();
    }
  }

  function refreshLevelSelectUI() {
    const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
    const tierClass = {
      EASY: 'easy-pill',
      MEDIUM: 'medium-pill',
      CHALLENGE: 'challenge-pill',
      HARD: 'hard-pill',
    };

    ui.levelCardsGrid.innerHTML = '';
    LEVEL_DEFS.forEach((def, idx) => {
      const unlocked = def.id <= progress.unlockedLevel;
      const earned = progress.stars[def.id] || 0;

      const tile = document.createElement('div');
      tile.className = `level-tile${unlocked ? '' : ' locked'}`;
      tile.innerHTML = `
        <div class="level-tile-header">
          <span class="level-pill ${tierClass[def.tier] || 'easy-pill'}">LVL ${def.id} • ${def.tier}</span>
          <span class="stars-display">${starStr(earned)}</span>
        </div>
        <h3>${def.name}</h3>
        <div class="level-tile-meta">
          🔆 ${def.sensors.length} Sensor${def.sensors.length > 1 ? 's' : ''} • ⏱ ${formatTime(def.timeLimit)}<br/>
          ⚡ Target: ${def.leftTarget}L / ${def.rightTarget}R
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = `zen-btn ${unlocked ? 'primary-btn' : ''}`;
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? `Play Level ${def.id}` : '🔒 Locked';
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        sfx.click();
        loadLevel(idx);
      });

      tile.appendChild(btn);
      ui.levelCardsGrid.appendChild(tile);
    });

    ui.btnUnlockAll.classList.toggle('hidden', progress.unlockedLevel >= TOTAL_LEVELS);
  }

  function syncSoundButtons() {
    const label = sfx.enabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    const shortLabel = sfx.enabled ? '🔊 Sound ON' : '🔇 Sound OFF';
    ui.btnMenuSound.textContent = label;
    ui.btnPauseSound.textContent = label;
    ui.hudSoundBtn.textContent = shortLabel;
  }

  function toggleSound() {
    sfx.enabled = !sfx.enabled;
    syncSoundButtons();
    if (sfx.enabled) sfx.click();
  }

  // ==========================================================================
  // HUD & TUTORIAL UPDATES
  // ==========================================================================
  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateHUD() {
    if (!level) return;
    ui.hudLevelTag.textContent = level.def.tag;
    ui.hudLevelName.textContent = level.def.name;

    const ePct = (level.energySupply / level.maxEnergy) * 100;
    ui.hudEnergyText.textContent = `${level.energySupply} / ${level.maxEnergy}`;
    ui.hudEnergyFill.style.width = `${clamp(ePct, 0, 100)}%`;

    const lPct = (level.chutes.left.current / level.chutes.left.target) * 100;
    ui.hudLeftText.textContent = `${level.chutes.left.current} / ${level.chutes.left.target}`;
    ui.hudLeftFill.style.width = `${clamp(lPct, 0, 100)}%`;

    const rPct = (level.chutes.right.current / level.chutes.right.target) * 100;
    ui.hudRightText.textContent = `${level.chutes.right.current} / ${level.chutes.right.target}`;
    ui.hudRightFill.style.width = `${clamp(rPct, 0, 100)}%`;

    ui.hudTimer.textContent = formatTime(level.timeRemaining);
    ui.hudTimerCard.classList.toggle('urgent', level.timeRemaining <= 20 && level.id >= 2);

    const found = level.heatSources.filter((h) => h.discovered).length;
    ui.hudSources.textContent = `${found} / ${level.heatSources.length}`;
  }

  function updateTutorialBanner() {
    if (!level) return;
    if (level.id === 1) {
      ui.tutorialBadge.textContent = 'TUTORIAL';
      const s = level.sensors[0];
      const hs = level.heatSources[0];
      const dv = level.diverters[0];
      const dvMode = dv.modes[dv.modeIndex];
      const leftDone = level.chutes.left.current >= level.chutes.left.target;
      const rightDone = level.chutes.right.current >= level.chutes.right.target;

      if (!level.selectedSensorId) {
        ui.tutorialText.textContent = 'Step 1: Click the Bolometer sensor on the wooden terrace to select it.';
      } else if (!hs.discovered) {
        const targetAngle = Math.atan2(hs.y - s.y, hs.x - s.x);
        const diff = Math.abs(Math.atan2(Math.sin(s.angle - targetAngle), Math.cos(s.angle - targetAngle)));
        if (diff > 0.16) {
          ui.tutorialText.textContent = 'Step 2: Drag with your mouse, scroll, or hold A / D to aim into the Dark Chamber.';
        } else {
          ui.tutorialText.textContent = 'Step 3: Aim locked! Press SPACEBAR to scan and reveal the hidden heat source!';
        }
      } else if (!leftDone && dvMode === 'LEFT') {
        ui.tutorialText.textContent = 'Heat Source revealed! Press SPACEBAR once more to finish filling the Left Chute.';
      } else if (leftDone && !rightDone && dvMode === 'LEFT') {
        ui.tutorialText.textContent = 'Left Chute is full! Click the glowing Diverter Valve to switch flow to the Right Chute.';
      } else if (!rightDone && dvMode === 'RIGHT') {
        ui.tutorialText.textContent = 'Flow set to Right Chute! Press SPACEBAR to energize the Right Chute and complete the terrace.';
      } else {
        ui.tutorialText.textContent = 'Guide radiant energy into both Left and Right Output Chutes to finish!';
      }
    } else {
      ui.tutorialBadge.textContent = `CHAMBER ${level.id}`;
      ui.tutorialText.textContent = level.def.hint;
    }
  }

  // ==========================================================================
  // GAMEPLAY ACTIONS
  // ==========================================================================
  function getSelectedSensor() {
    if (!level || !level.selectedSensorId) return null;
    return level.sensors.find((s) => s.id === level.selectedSensorId) || null;
  }

  function spawnParticles(x, y, color, count = 12, speed = 110, life = 0.55) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.8);
      level.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 2.5 + Math.random() * 3.5,
        color,
        life,
        maxLife: life,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#ffffff') {
    level.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  function toggleDiverter(dv) {
    dv.modeIndex = (dv.modeIndex + 1) % dv.modes.length;
    dv.spinAnim = 1;
    sfx.switchValve();
    spawnParticles(dv.x, dv.y, '#4ef0b8', 10, 80, 0.45);
    addFloatingText(dv.x, dv.y - 26, `FLOW: ${dv.modes[dv.modeIndex]}`, '#7df7d2');
    updateTutorialBanner();
  }

  function launchEnergyOrb(heatSource, targetSide, amount) {
    const dv = level.diverters.find((d) => d.id === heatSource.diverterId);
    if (!dv) return;
    const pathToValve = dv.sourceWaypoints;
    const pathFromValve = dv.paths[targetSide];
    const waypoints = [...pathToValve, ...pathFromValve.slice(1)];

    level.orbs.push({
      waypoints,
      segIndex: 0,
      t: 0,
      speed: 450,
      x: waypoints[0].x,
      y: waypoints[0].y,
      targetSide,
      amount,
      color: targetSide === 'LEFT' ? '#ffbe55' : '#ff6f5e',
    });
  }

  function activateScan() {
    if (gameState !== STATES.PLAYING || !level || level.ended) return;

    const sensor = getSelectedSensor();
    if (!sensor) {
      sfx.missChamber();
      addFloatingText(VIEW_W / 2, 505, 'SELECT A SENSOR FIRST!', '#ffd36b');
      return;
    }

    if (sensor.cooldown > 0) return;

    if (level.energySupply < level.scanCost) {
      checkEndConditions();
      return;
    }

    level.energySupply = Math.max(0, level.energySupply - level.scanCost);
    sensor.cooldown = 0.42;
    sensor.recoil = 1;
    sfx.scanBeam();

    const ray = castSensorRay(sensor);
    const beamColor = ray.hitType === 'knot' ? '#ff7056' : ray.hitType === 'heat' ? '#ffd15c' : '#45e3ff';

    level.activeBeams.push({
      ox: ray.ox,
      oy: ray.oy,
      hx: ray.hitX,
      hy: ray.hitY,
      angle: sensor.angle,
      color: beamColor,
      hitType: ray.hitType,
      life: 0.62,
      maxLife: 0.62,
    });

    for (const lf of ray.brushedLeaves) {
      lf.swayFlash = 1;
      spawnParticles(lf.x, lf.y, '#7bf29f', 5, 55, 0.45);
    }

    if (ray.hitType === 'heat' && ray.hitObj) {
      const hs = ray.hitObj;
      const firstFind = !hs.discovered;
      hs.discovered = true;
      hs.pulse = 1;
      if (firstFind) {
        hs.discoverFlash = 1;
        sfx.discoverHeat();
        spawnParticles(hs.x, hs.y, '#ff9d3b', 28, 175, 0.85);
        addFloatingText(hs.x, hs.y - 36, 'HEAT SOURCE DISCOVERED!', '#ffd45e');
      } else {
        sfx.harvestHeat();
        spawnParticles(hs.x, hs.y, '#ffd15c', 14, 120, 0.55);
      }

      if (hs.heatRemaining > 0) {
        const harvest = Math.min(level.harvestAmount, hs.heatRemaining);
        hs.heatRemaining -= harvest;
        const dv = level.diverters.find((d) => d.id === hs.diverterId);
        const mode = dv ? dv.modes[dv.modeIndex] : 'LEFT';

        if (mode === 'SPLIT') {
          const half = Math.floor(harvest / 2);
          launchEnergyOrb(hs, 'LEFT', half);
          launchEnergyOrb(hs, 'RIGHT', harvest - half);
        } else {
          launchEnergyOrb(hs, mode, harvest);
        }
      } else {
        addFloatingText(hs.x, hs.y - 26, 'SOURCE DEPLETED', '#ff9b82');
      }
    } else if (ray.hitType === 'knot' && ray.hitObj) {
      ray.hitObj.hitFlash = 1;
      sfx.knotBlocked();
      spawnParticles(ray.hitX, ray.hitY, '#ff6d4d', 16, 130, 0.55);
      addFloatingText(ray.hitX, ray.hitY - 22, 'BLOCKED BY KNOT!', '#ff8570');
    } else {
      sfx.missChamber();
      spawnParticles(ray.hitX, ray.hitY, '#66e6ff', 8, 70, 0.4);
      addFloatingText(ray.hitX, ray.hitY - 18, 'NO HEAT FOUND', '#9fdff0');
    }

    updateHUD();
    updateTutorialBanner();
  }

  function isLevelWon() {
    if (!level) return false;
    const allFound = level.heatSources.every((h) => h.discovered);
    const leftOk = level.chutes.left.current >= level.chutes.left.target;
    const rightOk = level.chutes.right.current >= level.chutes.right.target;
    return allFound && leftOk && rightOk;
  }

  function triggerVictory() {
    if (!level || level.ended) return;
    level.ended = true;
    sfx.victory();

    const eRatio = level.energySupply / level.maxEnergy;
    let stars = 1;
    if (level.id === 1) {
      if (eRatio >= 0.5) stars = 3;
      else if (eRatio >= 0.25) stars = 2;
    } else {
      if (eRatio >= 0.35 && level.timeRemaining >= 20) stars = 3;
      else if (eRatio >= 0.15 && level.timeRemaining >= 8) stars = 2;
    }

    progress.stars[level.id] = Math.max(progress.stars[level.id] || 0, stars);
    if (level.id < TOTAL_LEVELS && progress.unlockedLevel < level.id + 1) {
      progress.unlockedLevel = level.id + 1;
    }
    saveProgress();

    const foundCount = level.heatSources.filter((h) => h.discovered).length;
    ui.victoryStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    ui.vicSources.textContent = `${foundCount} / ${level.heatSources.length}`;
    ui.vicEnergy.textContent = `${level.energySupply} / ${level.maxEnergy}`;
    ui.vicTime.textContent = formatTime(level.timeRemaining);
    ui.vicChutes.textContent = `${level.chutes.left.current}/${level.chutes.left.target} & ${level.chutes.right.current}/${level.chutes.right.target}`;

    if (level.id < TOTAL_LEVELS) {
      const nextDef = LEVEL_DEFS[level.id];
      ui.victoryBadge.textContent = `LEVEL ${level.id} CLEARED`;
      ui.victoryTitle.textContent = `${level.def.name} Complete!`;
      ui.victorySubtitle.textContent = `Level ${nextDef.id}: ${nextDef.name} is now unlocked!`;
      ui.btnNextLevel.textContent = `➡ Next: Level ${nextDef.id}`;
      ui.btnNextLevel.classList.remove('hidden');
    } else {
      ui.victoryBadge.textContent = 'ALL 10 CHAMBERS MASTERED';
      ui.victoryTitle.textContent = 'Grand Sanctuary Victory!';
      ui.victorySubtitle.textContent = 'You conquered all 10 Bonsai Bolometer chambers and balanced every radiant circuit!';
      ui.btnNextLevel.classList.add('hidden');
    }

    spawnParticles(level.chutes.left.x, level.chutes.left.y, '#ffd15c', 26, 170, 1.0);
    spawnParticles(level.chutes.right.x, level.chutes.right.y, '#4ef0b8', 26, 170, 1.0);

    setGameState(STATES.VICTORY);
  }

  function triggerGameOver(reason) {
    if (!level || level.ended) return;
    level.ended = true;
    sfx.gameOver();

    const foundCount = level.heatSources.filter((h) => h.discovered).length;
    ui.goReason.textContent = reason;
    ui.goSources.textContent = `${foundCount} / ${level.heatSources.length}`;
    ui.goLeft.textContent = `${level.chutes.left.current} / ${level.chutes.left.target}`;
    ui.goRight.textContent = `${level.chutes.right.current} / ${level.chutes.right.target}`;
    setGameState(STATES.GAME_OVER);
  }

  function checkEndConditions() {
    if (!level || level.ended) return;
    if (isLevelWon()) {
      triggerVictory();
      return;
    }
    if (level.timeRemaining <= 0) {
      triggerGameOver('The countdown reached zero before both output chutes were filled.');
      return;
    }
    if (level.energySupply < level.scanCost && level.orbs.length === 0) {
      triggerGameOver('Energy supply was exhausted before completing both output chutes.');
    }
  }

  // ==========================================================================
  // UPDATE LOOP
  // ==========================================================================
  function updateAmbient(dt) {
    menuTime += dt;
    for (const lf of ambientLeaves) {
      lf.x += lf.vx * dt;
      lf.y += lf.vy * dt + Math.sin(menuTime * 1.8 + lf.rot) * 8 * dt;
      lf.rot += lf.rotSpeed * dt;
      if (lf.x > VIEW_W + 24) lf.x = -24;
      if (lf.y > VIEW_H + 24) {
        lf.y = -24;
        lf.x = (lf.x + 190) % VIEW_W;
      }
    }
  }

  function updatePlaying(dt) {
    if (!level || level.ended) return;
    level.elapsed += dt;

    const prevSec = Math.ceil(level.timeRemaining);
    level.timeRemaining = Math.max(0, level.timeRemaining - dt);
    const currSec = Math.ceil(level.timeRemaining);
    if (currSec !== prevSec) {
      updateHUD();
    }

    const sensor = getSelectedSensor();
    if (sensor) {
      let rotDir = 0;
      if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) rotDir -= 1;
      if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) rotDir += 1;
      if (rotDir !== 0) {
        sensor.angle += rotDir * 1.48 * dt;
        sensor.aimedTouched = true;
        updateTutorialBanner();
      }
    }

    for (const s of level.sensors) {
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
      if (s.recoil > 0) s.recoil = Math.max(0, s.recoil - dt * 3.5);
    }
    for (const hs of level.heatSources) {
      if (hs.pulse > 0) hs.pulse = Math.max(0, hs.pulse - dt * 2.2);
      if (hs.discoverFlash > 0) hs.discoverFlash = Math.max(0, hs.discoverFlash - dt * 1.3);
    }
    for (const dv of level.diverters) {
      if (dv.spinAnim > 0) dv.spinAnim = Math.max(0, dv.spinAnim - dt * 4.0);
    }
    for (const kn of level.branchKnots) {
      if (kn.hitFlash > 0) kn.hitFlash = Math.max(0, kn.hitFlash - dt * 2.8);
    }
    for (const lf of level.harmlessLeaves) {
      if (lf.swayFlash > 0) lf.swayFlash = Math.max(0, lf.swayFlash - dt * 2.4);
    }
    level.chutes.left.pulse = Math.max(0, level.chutes.left.pulse - dt * 2.5);
    level.chutes.right.pulse = Math.max(0, level.chutes.right.pulse - dt * 2.5);

    for (let i = level.activeBeams.length - 1; i >= 0; i--) {
      level.activeBeams[i].life -= dt;
      if (level.activeBeams[i].life <= 0) {
        level.activeBeams.splice(i, 1);
      }
    }

    for (let i = level.orbs.length - 1; i >= 0; i--) {
      const orb = level.orbs[i];
      const p0 = orb.waypoints[orb.segIndex];
      const p1 = orb.waypoints[orb.segIndex + 1];
      if (!p1) {
        level.orbs.splice(i, 1);
        continue;
      }
      const segLen = Math.max(1, dist(p0.x, p0.y, p1.x, p1.y));
      orb.t += (orb.speed * dt) / segLen;

      while (orb.t >= 1 && orb.segIndex < orb.waypoints.length - 1) {
        orb.t -= 1;
        orb.segIndex += 1;
      }

      if (orb.segIndex >= orb.waypoints.length - 1) {
        const chute = orb.targetSide === 'LEFT' ? level.chutes.left : level.chutes.right;
        if (chute.current < chute.target) {
          chute.current = Math.min(chute.target, chute.current + orb.amount);
          chute.pulse = 1;
          sfx.chuteFill();
          spawnParticles(chute.x, chute.y, orb.color, 16, 120, 0.55);
          addFloatingText(chute.x, chute.y - 48, `+${orb.amount} ENERGY`, '#ffe082');
        } else {
          sfx.chuteOverflow();
          spawnParticles(chute.x, chute.y - 20, '#cfd8dc', 10, 75, 0.45);
          addFloatingText(chute.x, chute.y - 52, 'CHUTE FULL!', '#ff8c78');
        }
        level.orbs.splice(i, 1);
        updateHUD();
        updateTutorialBanner();
      } else {
        const a = orb.waypoints[orb.segIndex];
        const b = orb.waypoints[orb.segIndex + 1];
        orb.x = a.x + (b.x - a.x) * orb.t;
        orb.y = a.y + (b.y - a.y) * orb.t;
      }
    }

    for (let i = level.particles.length - 1; i >= 0; i--) {
      const p = level.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) level.particles.splice(i, 1);
    }

    for (let i = level.floatingTexts.length - 1; i >= 0; i--) {
      const ft = level.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) level.floatingTexts.splice(i, 1);
    }

    checkEndConditions();
  }

  // ==========================================================================
  // RENDERING
  // ==========================================================================
  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawZenBackground() {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    bgGrad.addColorStop(0, '#132722');
    bgGrad.addColorStop(0.5, '#19332b');
    bgGrad.addColorStop(1, '#10221d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    roundRectPath(ARENA.x, ARENA.y, ARENA.w, ARENA.h, 24);
    const sandGrad = ctx.createRadialGradient(640, 380, 60, 640, 380, 720);
    sandGrad.addColorStop(0, '#27473c');
    sandGrad.addColorStop(0.7, '#1d372e');
    sandGrad.addColorStop(1, '#142822');
    ctx.fillStyle = sandGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(116, 214, 179, 0.24)';
    ctx.stroke();

    ctx.save();
    roundRectPath(ARENA.x + 4, ARENA.y + 4, ARENA.w - 8, ARENA.h - 8, 20);
    ctx.clip();
    ctx.strokeStyle = 'rgba(180, 236, 214, 0.055)';
    ctx.lineWidth = 2;
    for (let y = ARENA.y + 24; y < ARENA.y + ARENA.h; y += 26) {
      ctx.beginPath();
      for (let x = ARENA.x; x <= ARENA.x + ARENA.w; x += 40) {
        const wave = Math.sin(x * 0.015 + y * 0.05) * 6;
        if (x === ARENA.x) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    const ponds = [
      { x: 115, y: 145, r: 68 },
      { x: 1165, y: 145, r: 68 },
      { x: 115, y: 595, r: 64 },
      { x: 1165, y: 595, r: 64 },
    ];
    for (const p of ponds) {
      ctx.fillStyle = 'rgba(30, 108, 122, 0.34)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(102, 232, 224, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.68 + Math.sin(menuTime * 1.4 + p.x) * 0.05), 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#3cb371';
      ctx.beginPath();
      ctx.arc(p.x + 16, p.y - 10, 12, 0.3, Math.PI * 2 - 0.25);
      ctx.lineTo(p.x + 16, p.y - 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWoodenDeck() {
    for (const d of level.decks) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      roundRectPath(d.x + 4, d.y + 6, d.w, d.h, 14);
      ctx.fill();

      const woodGrad = ctx.createLinearGradient(d.x, d.y, d.x, d.y + d.h);
      woodGrad.addColorStop(0, '#9c663b');
      woodGrad.addColorStop(0.5, '#7e4f2b');
      woodGrad.addColorStop(1, '#5e381d');
      ctx.fillStyle = woodGrad;
      roundRectPath(d.x, d.y, d.w, d.h, 14);
      ctx.fill();

      ctx.strokeStyle = '#3b2110';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.clip();
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.35)';
      ctx.lineWidth = 1.5;
      for (let px = d.x + 28; px < d.x + d.w; px += 28) {
        ctx.beginPath();
        ctx.moveTo(px, d.y);
        ctx.lineTo(px, d.y + d.h);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPolyline(pts, strokeStyle, width, glow = false) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = width;
    if (glow) {
      ctx.shadowColor = strokeStyle;
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawConduits() {
    for (const dv of level.diverters) {
      const hs = level.heatSources.find((h) => h.diverterId === dv.id);
      const sourceActive = hs && hs.discovered;
      const mode = dv.modes[dv.modeIndex];

      drawPolyline(dv.sourceWaypoints, '#2e241d', 12);
      drawPolyline(dv.sourceWaypoints, sourceActive ? '#ff9d3b' : '#57463a', 5, sourceActive);

      for (const side of ['LEFT', 'RIGHT']) {
        const pts = dv.paths[side];
        if (!pts) continue;
        const isActive = sourceActive && (mode === side || mode === 'SPLIT');
        const activeColor = side === 'LEFT' ? '#ffbe55' : '#ff6f5e';
        drawPolyline(pts, '#2a2320', 12);
        drawPolyline(pts, isActive ? activeColor : '#51443c', isActive ? 5.5 : 4, isActive);

        if (isActive) {
          ctx.save();
          ctx.strokeStyle = '#fff5d6';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 14]);
          ctx.lineDashOffset = -menuTime * 48;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function drawChute(chute, side) {
    const isLeft = side === 'LEFT';
    const pct = clamp(chute.current / chute.target, 0, 1);
    const done = chute.current >= chute.target;
    const baseColor = isLeft ? '#ffb84d' : '#ff6e59';
    const scale = 1 + chute.pulse * 0.08;

    ctx.save();
    ctx.translate(chute.x, chute.y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    roundRectPath(-42, -52, 84, 108, 16);
    ctx.fill();

    const metalGrad = ctx.createLinearGradient(-40, -54, 40, 52);
    metalGrad.addColorStop(0, '#364d4b');
    metalGrad.addColorStop(1, '#1a2b29');
    ctx.fillStyle = metalGrad;
    roundRectPath(-40, -54, 80, 104, 15);
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = done ? '#4ef0b8' : baseColor;
    ctx.stroke();

    ctx.fillStyle = '#0c1615';
    roundRectPath(-24, -36, 48, 64, 9);
    ctx.fill();

    if (pct > 0) {
      const fillH = 60 * pct;
      const tankGrad = ctx.createLinearGradient(0, 26 - fillH, 0, 26);
      tankGrad.addColorStop(0, '#fff0b3');
      tankGrad.addColorStop(0.35, baseColor);
      tankGrad.addColorStop(1, isLeft ? '#cc6600' : '#b82a20');
      ctx.fillStyle = tankGrad;
      roundRectPath(-21, 26 - fillH, 42, fillH, 6);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${chute.current}/${chute.target}`, 0, 42);

    ctx.fillStyle = done ? '#74ffd2' : '#c6e5da';
    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.fillText(done ? '✓ FULL' : chute.label, 0, -64);

    ctx.restore();
  }

  function drawDarkChambers() {
    for (const ch of level.chambers) {
      ctx.save();
      roundRectPath(ch.x, ch.y, ch.w, ch.h, 12);
      const chGrad = ctx.createRadialGradient(
        ch.x + ch.w / 2,
        ch.y + ch.h / 2,
        15,
        ch.x + ch.w / 2,
        ch.y + ch.h / 2,
        Math.max(ch.w, ch.h) * 0.72
      );
      chGrad.addColorStop(0, '#070e17');
      chGrad.addColorStop(1, '#0d1926');
      ctx.fillStyle = chGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(72, 214, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = ch.x + 25; gx < ch.x + ch.w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, ch.y);
        ctx.lineTo(gx, ch.y + ch.h);
        ctx.stroke();
      }
      for (let gy = ch.y + 25; gy < ch.y + ch.h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(ch.x, gy);
        ctx.lineTo(ch.x + ch.w, gy);
        ctx.stroke();
      }

      for (const b of level.activeBeams) {
        const alpha = (b.life / b.maxLife) * 0.28;
        ctx.fillStyle = `rgba(78, 240, 210, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(b.ox, b.oy);
        ctx.lineTo(b.hx + Math.cos(b.angle + 0.16) * 45, b.hy + Math.sin(b.angle + 0.16) * 45);
        ctx.lineTo(b.hx + Math.cos(b.angle - 0.16) * 45, b.hy + Math.sin(b.angle - 0.16) * 45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.lineCap = 'round';
      for (const w of ch.walls) {
        ctx.strokeStyle = '#33484c';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        ctx.strokeStyle = '#60868b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();
      }

      if (ch.aperture) {
        ctx.strokeStyle = 'rgba(72, 232, 255, 0.5)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(ch.aperture.x1, ch.aperture.y);
        ctx.lineTo(ch.aperture.x2, ch.aperture.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (ch.label) {
        ctx.fillStyle = 'rgba(155, 226, 232, 0.65)';
        ctx.font = 'bold 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ch.label, ch.x + ch.w / 2, ch.y - 10);
      }
      ctx.restore();
    }
  }

  function drawHeatSources() {
    for (const hs of level.heatSources) {
      if (!hs.discovered) continue;
      ctx.save();
      ctx.translate(hs.x, hs.y);
      const pulseR = hs.r + 10 + Math.sin(menuTime * 4.5) * 3 + hs.pulse * 8;

      const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, pulseR + 18);
      aura.addColorStop(0, 'rgba(255, 230, 128, 0.95)');
      aura.addColorStop(0.45, 'rgba(255, 130, 46, 0.65)');
      aura.addColorStop(1, 'rgba(255, 70, 30, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, pulseR + 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hs.heatRemaining > 0 ? '#ff9d3b' : '#58696e';
      ctx.beginPath();
      ctx.arc(0, 0, hs.r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hs.heatRemaining > 0 ? '#fff5c0' : '#9aaab0';
      ctx.beginPath();
      ctx.arc(-4, -4, hs.r * 0.34, 0, Math.PI * 2);
      ctx.fill();

      const ratio = hs.heatRemaining / hs.capacity;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, hs.r + 4, 0, Math.PI * 2);
      ctx.stroke();

      if (ratio > 0) {
        ctx.strokeStyle = '#ffd54f';
        ctx.beginPath();
        ctx.arc(0, 0, hs.r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();
      }

      ctx.fillStyle = '#fff8dc';
      ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hs.heatRemaining > 0 ? `${hs.heatRemaining} HEAT` : 'EMPTY', 0, hs.r + 20);
      ctx.restore();
    }
  }

  function drawBranchKnots() {
    for (const kn of level.branchKnots) {
      ctx.save();
      ctx.translate(kn.x, kn.y);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.arc(3, 5, kn.r + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3b2013';
      ctx.beginPath();
      const spikes = 9;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes + 0.2;
        const rad = i % 2 === 0 ? kn.r + 5 : kn.r - 3;
        const sx = Math.cos(a) * rad;
        const sy = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = kn.hitFlash > 0 ? '#ff6f56' : '#804125';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#57311d';
      ctx.beginPath();
      ctx.arc(0, 0, kn.r * 0.68, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = kn.hitFlash > 0 ? '#ffd54f' : '#ff7744';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-kn.r * 0.4, -kn.r * 0.2);
      ctx.lineTo(0, 2);
      ctx.lineTo(kn.r * 0.38, -kn.r * 0.3);
      ctx.moveTo(0, 2);
      ctx.lineTo(kn.r * 0.15, kn.r * 0.42);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHarmlessLeaves() {
    const palettes = [
      ['#2d8a5b', '#41b87a', '#7be495'],
      ['#267d62', '#39ab85', '#6ee8b7'],
      ['#368c48', '#52ba5e', '#8de87d'],
    ];
    for (const lf of level.harmlessLeaves) {
      const sway = Math.sin(menuTime * 2.2 + lf.x * 0.03) * 3 + lf.swayFlash * 5;
      const pal = palettes[lf.tone % palettes.length];
      ctx.save();
      ctx.translate(lf.x + sway, lf.y);
      ctx.globalAlpha = 0.78;
      const puffs = [
        { dx: -lf.r * 0.36, dy: 4, s: 0.65, c: pal[0] },
        { dx: lf.r * 0.36, dy: 6, s: 0.62, c: pal[0] },
        { dx: 0, dy: -4, s: 0.78, c: pal[1] },
        { dx: -4, dy: -10, s: 0.48, c: pal[2] },
      ];
      for (const p of puffs) {
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.dx, p.dy, lf.r * p.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBonsaiTree(x, y, scale, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -scale : scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(3, 28, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2f4d57';
    roundRectPath(-28, 8, 56, 20, 6);
    ctx.fill();
    ctx.strokeStyle = '#6ba3b5';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#5c3822';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-18, -8, 22, -24, -4, -44);
    ctx.stroke();

    ctx.strokeStyle = '#825233';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2, 8);
    ctx.bezierCurveTo(-16, -8, 19, -24, -4, -42);
    ctx.stroke();

    const sway = Math.sin(menuTime * 1.8 + x * 0.02) * 2.5;
    const clouds = [
      { cx: -22 + sway, cy: -34, r: 22, c: '#298055' },
      { cx: 18 + sway, cy: -26, r: 19, c: '#2d8f5d' },
      { cx: -2 + sway, cy: -50, r: 25, c: '#3eb574' },
      { cx: -6 + sway, cy: -56, r: 14, c: '#74e69a' },
    ];
    for (const cl of clouds) {
      ctx.fillStyle = cl.c;
      ctx.beginPath();
      ctx.arc(cl.cx, cl.cy, cl.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDiverters() {
    for (const dv of level.diverters) {
      const mode = dv.modes[dv.modeIndex];
      const hovered = hoverTarget && hoverTarget.type === 'diverter' && hoverTarget.obj.id === dv.id;

      ctx.save();
      ctx.translate(dv.x, dv.y);

      if (hovered) {
        ctx.strokeStyle = 'rgba(78, 240, 184, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#243c39';
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#d4a359';
      ctx.stroke();

      ctx.fillStyle = mode === 'SPLIT' ? '#6befff' : mode === 'LEFT' ? '#ffbe55' : '#ff6f5e';
      ctx.font = 'bold 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyph = mode === 'LEFT' ? '◀' : mode === 'RIGHT' ? '▶' : '◀▶';
      ctx.fillText(glyph, 0, 1);

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#dffcf0';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.fillText(`VALVE: ${mode}`, 0, 36);
      ctx.restore();
    }
  }

  function drawSensors() {
    for (const s of level.sensors) {
      const isSelected = level.selectedSensorId === s.id;
      const hovered = hoverTarget && hoverTarget.type === 'sensor' && hoverTarget.obj.id === s.id;

      if (isSelected) {
        const dx = Math.cos(s.angle);
        const dy = Math.sin(s.angle);
        let maxT = 1200;
        for (const ch of level.chambers) {
          for (const w of ch.walls) {
            const t = raySegmentIntersect(s.x, s.y, dx, dy, w.x1, w.y1, w.x2, w.y2);
            if (t !== null && t < maxT) maxT = t;
          }
        }
        for (const kn of level.branchKnots) {
          const t = rayCircleIntersect(s.x, s.y, dx, dy, kn.x, kn.y, kn.r);
          if (t !== null && t < maxT) maxT = t;
        }
        for (const hs of level.heatSources) {
          if (hs.discovered) {
            const t = rayCircleIntersect(s.x, s.y, dx, dy, hs.x, hs.y, hs.r);
            if (t !== null && t < maxT) maxT = t;
          }
        }
        const endX = s.x + dx * maxT;
        const endY = s.y + dy * maxT;

        ctx.save();
        ctx.strokeStyle = 'rgba(72, 232, 255, 0.42)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -menuTime * 26;
        ctx.beginPath();
        ctx.moveTo(s.x + dx * 26, s.y + dy * 26);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(72, 232, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(endX, endY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(s.x, s.y);

      if (isSelected || hovered) {
        ctx.strokeStyle = isSelected ? '#4ef0b8' : 'rgba(130, 240, 210, 0.55)';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.setLineDash(isSelected ? [8, 5] : []);
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = '#283d3b';
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#89c2b2';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(s.angle);
      ctx.translate(-s.recoil * 5, 0);

      ctx.fillStyle = '#c89b54';
      roundRectPath(8, -8, 22, 16, 4);
      ctx.fill();
      ctx.strokeStyle = '#3b2710';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#52f0ff';
      ctx.beginPath();
      ctx.arc(28, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();

      const domeGrad = ctx.createLinearGradient(-14, -14, 14, 14);
      domeGrad.addColorStop(0, isSelected ? '#4ef0b8' : '#3a9d86');
      domeGrad.addColorStop(1, '#1a544a');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c6fff0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      const deg = Math.round((s.angle * 180) / Math.PI);
      ctx.fillStyle = isSelected ? '#9effdf' : '#cde6dd';
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isSelected ? `${s.label} (${deg}°)` : s.label, 0, 42);
      ctx.restore();
    }
  }

  function drawActiveBeams() {
    for (const b of level.activeBeams) {
      const alpha = b.life / b.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      ctx.strokeStyle = b.color;
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.ox, b.oy);
      ctx.lineTo(b.hx, b.hy);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = alpha * 0.95;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.ox, b.oy);
      ctx.lineTo(b.hx, b.hy);
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.arc(b.hx, b.hy, 14 * (1.2 - alpha * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOrbsAndParticles() {
    for (const orb of level.orbs) {
      ctx.save();
      ctx.shadowColor = orb.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of level.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of level.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawAmbientLeaves() {
    for (const lf of ambientLeaves) {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.rot);
      ctx.fillStyle = lf.isSakura ? 'rgba(255, 168, 206, 0.65)' : 'rgba(118, 232, 166, 0.52)';
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size * 1.4, lf.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawMenuGardenBackdrop() {
    drawZenBackground();

    ctx.save();
    ctx.fillStyle = '#7e4f2b';
    roundRectPath(140, 480, 1000, 90, 18);
    ctx.fill();
    ctx.strokeStyle = '#3b2110';
    ctx.lineWidth = 3;
    ctx.stroke();

    roundRectPath(440, 130, 400, 195, 16);
    ctx.fillStyle = '#09121c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(78, 240, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    const sweepAngle = -Math.PI / 2 + Math.sin(menuTime * 0.9) * 0.48;
    const bx = 640 + Math.cos(sweepAngle) * 320;
    const by = 520 + Math.sin(sweepAngle) * 320;
    ctx.strokeStyle = 'rgba(78, 240, 210, 0.35)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(640, 520);
    ctx.lineTo(bx, by);
    ctx.stroke();

    drawBonsaiTree(240, 465, 1.35, false);
    drawBonsaiTree(1040, 465, 1.35, true);
    drawBonsaiTree(170, 230, 0.95, false);
    drawBonsaiTree(1110, 230, 0.95, true);
    ctx.restore();

    drawAmbientLeaves();
  }

  function render() {
    if (!level || gameState === STATES.MENU || gameState === STATES.HOW_TO || gameState === STATES.LEVEL_SELECT) {
      drawMenuGardenBackdrop();
      return;
    }

    drawZenBackground();
    drawWoodenDeck();
    drawConduits();
    drawDarkChambers();
    drawHeatSources();
    drawChute(level.chutes.left, 'LEFT');
    drawChute(level.chutes.right, 'RIGHT');
    drawBranchKnots();
    drawHarmlessLeaves();
    for (const bt of level.bonsaiTrees) {
      drawBonsaiTree(bt.x, bt.y, bt.scale, bt.flip);
    }
    drawDiverters();
    drawSensors();
    drawActiveBeams();
    drawOrbsAndParticles();
    drawAmbientLeaves();
  }

  // ==========================================================================
  // INPUT HANDLING
  // ==========================================================================
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW_W / rect.width;
    const scaleY = VIEW_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function findInteractiveAt(x, y) {
    if (!level) return null;
    for (const dv of level.diverters) {
      if (dist(x, y, dv.x, dv.y) <= 30) {
        return { type: 'diverter', obj: dv };
      }
    }
    for (const s of level.sensors) {
      if (dist(x, y, s.x, s.y) <= 36) {
        return { type: 'sensor', obj: s };
      }
    }
    if (level.id === 1) {
      if (dist(x, y, level.chutes.left.x, level.chutes.left.y) <= 46) {
        return { type: 'chute', side: 'LEFT' };
      }
      if (dist(x, y, level.chutes.right.x, level.chutes.right.y) <= 46) {
        return { type: 'chute', side: 'RIGHT' };
      }
    }
    return null;
  }

  canvas.addEventListener('mousedown', (e) => {
    if (gameState !== STATES.PLAYING || !level || level.ended) return;
    const pt = getCanvasCoords(e);
    mouse.x = pt.x;
    mouse.y = pt.y;
    mouse.down = true;

    const hit = findInteractiveAt(pt.x, pt.y);
    if (hit && hit.type === 'diverter') {
      toggleDiverter(hit.obj);
      return;
    }
    if (hit && hit.type === 'chute' && level.id === 1) {
      const dv = level.diverters[0];
      const desired = dv.modes.indexOf(hit.side);
      if (desired !== -1 && dv.modeIndex !== desired) {
        dv.modeIndex = desired;
        dv.spinAnim = 1;
        sfx.switchValve();
        addFloatingText(dv.x, dv.y - 26, `FLOW: ${hit.side}`, '#7df7d2');
        updateTutorialBanner();
      }
      return;
    }
    if (hit && hit.type === 'sensor') {
      level.selectedSensorId = hit.obj.id;
      sfx.selectSensor();
      isDraggingAim = true;
      updateTutorialBanner();
      return;
    }

    const sensor = getSelectedSensor();
    if (sensor) {
      isDraggingAim = true;
      sensor.angle = Math.atan2(pt.y - sensor.y, pt.x - sensor.x);
      sensor.aimedTouched = true;
      updateTutorialBanner();
    }
  });

  window.addEventListener('mousemove', (e) => {
    const pt = getCanvasCoords(e);
    mouse.x = pt.x;
    mouse.y = pt.y;

    if (gameState !== STATES.PLAYING || !level) {
      canvas.style.cursor = 'default';
      return;
    }

    hoverTarget = findInteractiveAt(pt.x, pt.y);
    canvas.style.cursor = hoverTarget ? 'pointer' : isDraggingAim ? 'crosshair' : 'default';

    if (isDraggingAim && !level.ended) {
      const sensor = getSelectedSensor();
      if (sensor && dist(pt.x, pt.y, sensor.x, sensor.y) > 10) {
        sensor.angle = Math.atan2(pt.y - sensor.y, pt.x - sensor.x);
        sensor.aimedTouched = true;
        updateTutorialBanner();
      }
    }
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
    isDraggingAim = false;
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (gameState !== STATES.PLAYING || !level || level.ended) return;
      e.preventDefault();
      const sensor = getSelectedSensor();
      if (!sensor) return;
      sensor.angle += e.deltaY > 0 ? 0.05 : -0.05;
      sensor.aimedTouched = true;
      updateTutorialBanner();
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      if (gameState === STATES.PLAYING) {
        e.preventDefault();
        if (!e.repeat) activateScan();
      }
      return;
    }

    if (e.code === 'KeyR' && !e.repeat) {
      if (
        gameState === STATES.PLAYING ||
        gameState === STATES.PAUSED ||
        gameState === STATES.VICTORY ||
        gameState === STATES.GAME_OVER
      ) {
        sfx.click();
        loadLevel(currentLevelIdx);
      }
      return;
    }

    if (e.code === 'Escape' && !e.repeat) {
      if (gameState === STATES.PLAYING) {
        sfx.click();
        setGameState(STATES.PAUSED);
      } else if (gameState === STATES.PAUSED) {
        sfx.click();
        setGameState(STATES.PLAYING);
      } else if (gameState === STATES.HOW_TO || gameState === STATES.LEVEL_SELECT) {
        sfx.click();
        setGameState(STATES.MENU);
      }
      return;
    }

    keysDown.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
  });

  // ==========================================================================
  // UI BUTTON BINDINGS
  // ==========================================================================
  ui.btnPlay.addEventListener('click', () => {
    sfx.click();
    loadLevel(0);
  });

  ui.btnLevels.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.LEVEL_SELECT);
  });

  ui.btnHowto.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.HOW_TO);
  });

  ui.btnUnlockAll.addEventListener('click', () => {
    sfx.discoverHeat();
    progress.unlockedLevel = TOTAL_LEVELS;
    saveProgress();
    refreshLevelSelectUI();
  });

  ui.btnMenuSound.addEventListener('click', toggleSound);
  ui.btnPauseSound.addEventListener('click', toggleSound);
  ui.hudSoundBtn.addEventListener('click', toggleSound);

  ui.btnHowtoBack.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.MENU);
  });

  ui.btnLevelsBack.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.MENU);
  });

  ui.hudPauseBtn.addEventListener('click', () => {
    if (gameState === STATES.PLAYING) {
      sfx.click();
      setGameState(STATES.PAUSED);
    }
  });

  ui.hudRestartBtn.addEventListener('click', () => {
    sfx.click();
    loadLevel(currentLevelIdx);
  });

  ui.hudScanBtn.addEventListener('click', () => {
    activateScan();
  });

  ui.btnResume.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.PLAYING);
  });

  ui.btnPauseRestart.addEventListener('click', () => {
    sfx.click();
    loadLevel(currentLevelIdx);
  });

  ui.btnPauseMenu.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.MENU);
  });

  ui.btnNextLevel.addEventListener('click', () => {
    sfx.click();
    loadLevel(currentLevelIdx + 1);
  });

  ui.btnVicReplay.addEventListener('click', () => {
    sfx.click();
    loadLevel(currentLevelIdx);
  });

  ui.btnVicMenu.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.MENU);
  });

  ui.btnGoRetry.addEventListener('click', () => {
    sfx.click();
    loadLevel(currentLevelIdx);
  });

  ui.btnGoMenu.addEventListener('click', () => {
    sfx.click();
    setGameState(STATES.MENU);
  });

  // ==========================================================================
  // MAIN GAME LOOP
  // ==========================================================================
  let lastTimestamp = 0;

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    updateAmbient(dt);
    if (gameState === STATES.PLAYING) {
      updatePlaying(dt);
    }
    render();

    requestAnimationFrame(gameLoop);
  }

  // Boot
  loadProgress();
  syncSoundButtons();
  setGameState(STATES.MENU);
  requestAnimationFrame(gameLoop);
})();

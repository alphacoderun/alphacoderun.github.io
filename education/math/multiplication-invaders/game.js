/**
 * Multiplication Invaders — Core Game Engine, Space Invaders Canvas Renderer & UI Controller
 */
(function () {
  'use strict';

  const CANVAS_W = 920;
  const CANVAS_H = 450;
  const DEFENSE_LINE_Y = 382;
  const PLAYER_Y = 414;
  const CENTER_X = CANVAS_W / 2;
  const MAX_HP = 5;

  const POINTS = {
    ALIEN_BUTTON: 100,
    ALIEN_TYPED: 175,
    BOSS_BUTTON: 150,
    BOSS_TYPED: 250,
    BOSS_DEFEAT_BONUS: 500,
    EMPEROR_DEFEAT_BONUS: 1000,
    OVERCHARGE_BONUS: 250
  };

  /**
   * 12 Standard Levels arranged by pedagogical multiplication difficulty
   * (with Level 2 = ×2 and Level 3 = ×3 as specified, Bosses on Levels 3, 6, 9, 12),
   * followed by 3 Master Levels and 1 Grand Master Level.
   */
  const LEVELS = [
    {
      id: 'level-1',
      category: 'standard',
      number: 1,
      title: 'Level 1',
      subtitle: '×1 Times Table',
      tables: [1],
      difficulty: 'Warm-Up',
      alienSpeed: 28,
      stepDown: 15,
      medalName: 'Cadet Star Medal',
      medalIcon: '🌟',
      boss: null
    },
    {
      id: 'level-2',
      category: 'standard',
      number: 2,
      title: 'Level 2',
      subtitle: '×2 Times Table',
      tables: [2],
      difficulty: 'Easy',
      alienSpeed: 31,
      stepDown: 15,
      medalName: 'Twin-Laser Medal',
      medalIcon: '🎖️',
      boss: null
    },
    {
      id: 'level-3',
      category: 'standard',
      number: 3,
      title: 'Level 3',
      subtitle: '×3 Times Table',
      tables: [3],
      difficulty: 'Easy+',
      alienSpeed: 34,
      stepDown: 16,
      medalName: 'Tri-Core Valor Medal',
      medalIcon: '🏅',
      boss: {
        name: 'Tri-Core Dreadnought',
        hp: 6,
        speed: 44,
        descentSpeed: 3.2,
        chargeSec: 15,
        color: '#ff5d8f',
        style: 'tricore'
      }
    },
    {
      id: 'level-4',
      category: 'standard',
      number: 4,
      title: 'Level 4',
      subtitle: '×5 Times Table',
      tables: [5],
      difficulty: 'Easy+',
      alienSpeed: 36,
      stepDown: 16,
      medalName: 'Nova-Five Medal',
      medalIcon: '⭐',
      boss: null
    },
    {
      id: 'level-5',
      category: 'standard',
      number: 5,
      title: 'Level 5',
      subtitle: '×10 Times Table',
      tables: [10],
      difficulty: 'Moderate',
      alienSpeed: 38,
      stepDown: 16,
      medalName: 'Deca-Pulse Medal',
      medalIcon: '💫',
      boss: null
    },
    {
      id: 'level-6',
      category: 'standard',
      number: 6,
      title: 'Level 6',
      subtitle: '×4 Times Table',
      tables: [4],
      difficulty: 'Moderate',
      alienSpeed: 40,
      stepDown: 17,
      medalName: 'Quadra-Shield Medal',
      medalIcon: '🏅',
      boss: {
        name: 'Quadra-Titan Mech',
        hp: 7,
        speed: 50,
        descentSpeed: 3.5,
        chargeSec: 14,
        color: '#ff9e00',
        style: 'quadra'
      }
    },
    {
      id: 'level-7',
      category: 'standard',
      number: 7,
      title: 'Level 7',
      subtitle: '×11 Times Table',
      tables: [11],
      difficulty: 'Medium',
      alienSpeed: 42,
      stepDown: 17,
      medalName: 'Twin-Comet Medal',
      medalIcon: '☄️',
      boss: null
    },
    {
      id: 'level-8',
      category: 'standard',
      number: 8,
      title: 'Level 8',
      subtitle: '×9 Times Table',
      tables: [9],
      difficulty: 'Medium+',
      alienSpeed: 44,
      stepDown: 17,
      medalName: 'Solar-Nine Medal',
      medalIcon: '☀️',
      boss: null
    },
    {
      id: 'level-9',
      category: 'standard',
      number: 9,
      title: 'Level 9',
      subtitle: '×6 Times Table',
      tables: [6],
      difficulty: 'Hard',
      alienSpeed: 46,
      stepDown: 18,
      medalName: 'Hexa-Vanguard Medal',
      medalIcon: '🏅',
      boss: {
        name: 'Hexa-Viper Cruiser',
        hp: 8,
        speed: 56,
        descentSpeed: 3.8,
        chargeSec: 13.5,
        color: '#b5179e',
        style: 'hexa'
      }
    },
    {
      id: 'level-10',
      category: 'standard',
      number: 10,
      title: 'Level 10',
      subtitle: '×7 Times Table',
      tables: [7],
      difficulty: 'Hard',
      alienSpeed: 48,
      stepDown: 18,
      medalName: 'Nebula-Seven Medal',
      medalIcon: '🌌',
      boss: null
    },
    {
      id: 'level-11',
      category: 'standard',
      number: 11,
      title: 'Level 11',
      subtitle: '×8 Times Table',
      tables: [8],
      difficulty: 'Very Hard',
      alienSpeed: 50,
      stepDown: 18,
      medalName: 'Octa-Photon Medal',
      medalIcon: '⚡',
      boss: null
    },
    {
      id: 'level-12',
      category: 'standard',
      number: 12,
      title: 'Level 12',
      subtitle: '×12 Times Table',
      tables: [12],
      difficulty: 'Extreme',
      alienSpeed: 52,
      stepDown: 19,
      medalName: 'Dozen-Supreme Medal',
      medalIcon: '🏆',
      boss: {
        name: 'Dozen-Destroyer Mothership',
        hp: 8,
        speed: 62,
        descentSpeed: 4.0,
        chargeSec: 13,
        color: '#f72585',
        style: 'mothership'
      }
    },
    // ==================== MASTER LEVELS 1 - 3 ====================
    {
      id: 'master-1',
      category: 'master',
      number: 13,
      title: 'Master Level 1',
      subtitle: 'Tables 1× to 4×',
      tables: [1, 2, 3, 4],
      difficulty: 'Master I',
      alienSpeed: 46,
      stepDown: 16,
      medalName: 'Master I Cryo-Crest',
      medalIcon: '💠',
      boss: {
        name: 'Cryo-Hydra Overlord',
        hp: 8,
        speed: 60,
        descentSpeed: 3.8,
        chargeSec: 13,
        color: '#00bbf9',
        style: 'hydra'
      }
    },
    {
      id: 'master-2',
      category: 'master',
      number: 14,
      title: 'Master Level 2',
      subtitle: 'Tables 5× to 8×',
      tables: [5, 6, 7, 8],
      difficulty: 'Master II',
      alienSpeed: 49,
      stepDown: 17,
      medalName: 'Master II Pyro-Crest',
      medalIcon: '🔥',
      boss: {
        name: 'Pyro-Leviathan Titan',
        hp: 8,
        speed: 64,
        descentSpeed: 4.0,
        chargeSec: 12.5,
        color: '#ff6b35',
        style: 'leviathan'
      }
    },
    {
      id: 'master-3',
      category: 'master',
      number: 15,
      title: 'Master Level 3',
      subtitle: 'Tables 9× to 12×',
      tables: [9, 10, 11, 12],
      difficulty: 'Master III',
      alienSpeed: 52,
      stepDown: 17,
      medalName: 'Master III Void-Crest',
      medalIcon: '🔮',
      boss: {
        name: 'Void-Kraken Colossus',
        hp: 8,
        speed: 68,
        descentSpeed: 4.2,
        chargeSec: 12,
        color: '#9b5de5',
        style: 'kraken'
      }
    },
    // ==================== GRAND MASTER LEVEL ====================
    {
      id: 'grand-master',
      category: 'grand',
      number: 16,
      title: 'Grand Master Level',
      subtitle: 'All Tables 1× to 12×',
      tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      difficulty: 'Apex',
      alienSpeed: 52,
      stepDown: 16,
      medalName: 'Galactic Emperor Crown',
      medalIcon: '👑',
      boss: {
        name: 'Emperor Chronos-XII',
        hp: 12,
        speed: 72,
        descentSpeed: 4.2,
        chargeSec: 12,
        color: '#ffd166',
        style: 'emperor'
      }
    }
  ];

  const LEVEL_MAP = {};
  LEVELS.forEach((lvl) => {
    LEVEL_MAP[lvl.id] = lvl;
  });

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  const audio = new window.ArcadeAudio();
  const storage = new window.GameStorage();
  audio.setMuted(storage.isMuted());

  // ==================== DOM REFERENCES ====================
  const el = {
    brandHome: document.getElementById('brand-home'),
    btnNavMenu: document.getElementById('btn-nav-menu'),
    btnNavTrophies: document.getElementById('btn-nav-trophies'),
    navTrophyCount: document.getElementById('nav-trophy-count'),
    btnMute: document.getElementById('btn-mute'),

    screens: {
      menu: document.getElementById('menu-screen'),
      game: document.getElementById('game-screen'),
      victory: document.getElementById('victory-screen'),
      gameover: document.getElementById('gameover-screen'),
      trophy: document.getElementById('trophy-screen')
    },

    selectedMissionTitle: document.getElementById('selected-mission-title'),
    selectedMissionDesc: document.getElementById('selected-mission-desc'),
    btnStartSelected: document.getElementById('btn-start-selected'),
    standardProgressBadge: document.getElementById('standard-progress-badge'),
    masterProgressBadge: document.getElementById('master-progress-badge'),
    grandProgressBadge: document.getElementById('grand-progress-badge'),
    standardGrid: document.getElementById('standard-levels-grid'),
    masterGrid: document.getElementById('master-levels-grid'),
    grandContainer: document.getElementById('grand-master-container'),

    // Gameplay HUD
    hudLevelName: document.getElementById('hud-level-name'),
    hudWaveInfo: document.getElementById('hud-wave-info'),
    hudHearts: document.getElementById('hud-hearts'),
    hudHpText: document.getElementById('hud-hp-text'),
    hudScore: document.getElementById('hud-score'),
    hudAccuracyLive: document.getElementById('hud-accuracy-live'),
    hudMultiplier: document.getElementById('hud-multiplier'),
    hudStreakCount: document.getElementById('hud-streak-count'),
    hudRepairPips: document.getElementById('hud-repair-pips'),
    hudRepairLabel: document.getElementById('hud-repair-label'),
    hudTimer: document.getElementById('hud-timer'),
    hudBestTime: document.getElementById('hud-best-time'),
    btnPause: document.getElementById('btn-pause'),
    btnQuitGame: document.getElementById('btn-quit-game'),
    hudTargetEquation: document.getElementById('hud-target-equation'),
    bossHud: document.getElementById('boss-hud'),
    bossNameLabel: document.getElementById('boss-name-label'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    bossHpText: document.getElementById('boss-hp-text'),

    canvas: document.getElementById('game-canvas'),
    pauseOverlay: document.getElementById('pause-overlay'),
    pauseTimeLabel: document.getElementById('pause-time-label'),
    pauseScoreLabel: document.getElementById('pause-score-label'),
    btnResume: document.getElementById('btn-resume'),
    btnRestartPaused: document.getElementById('btn-restart-paused'),
    btnMenuPaused: document.getElementById('btn-menu-paused'),

    typedForm: document.getElementById('typed-form'),
    typedInput: document.getElementById('typed-input'),
    btnClearTyped: document.getElementById('btn-clear-typed'),
    btnFireTyped: document.getElementById('btn-fire-typed'),
    answerButtonsGrid: document.getElementById('answer-buttons-grid'),

    // Victory Screen
    newRecordBanner: document.getElementById('new-record-banner'),
    unlockAnnouncement: document.getElementById('unlock-announcement'),
    victoryHeading: document.getElementById('victory-heading'),
    victorySubtitle: document.getElementById('victory-subtitle'),
    victoryMedalGraphic: document.getElementById('victory-medal-graphic'),
    victoryMedalIcon: document.getElementById('victory-medal-icon'),
    victoryMedalTier: document.getElementById('victory-medal-tier'),
    victoryMedalName: document.getElementById('victory-medal-name'),
    victorySpeed: document.getElementById('victory-speed'),
    victorySpeedDelta: document.getElementById('victory-speed-delta'),
    victoryScore: document.getElementById('victory-score'),
    victoryAccuracy: document.getElementById('victory-accuracy'),
    victoryDatetime: document.getElementById('victory-datetime'),
    victoryMissedList: document.getElementById('victory-missed-list'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnReplayVictory: document.getElementById('btn-replay-victory'),
    btnHistoryVictory: document.getElementById('btn-history-victory'),
    btnTrophiesVictory: document.getElementById('btn-trophies-victory'),
    btnMenuVictory: document.getElementById('btn-menu-victory'),

    // Game Over Screen
    gameoverReason: document.getElementById('gameover-reason'),
    gameoverTime: document.getElementById('gameover-time'),
    gameoverScore: document.getElementById('gameover-score'),
    gameoverAccuracy: document.getElementById('gameover-accuracy'),
    gameoverStreak: document.getElementById('gameover-streak'),
    gameoverMissedList: document.getElementById('gameover-missed-list'),
    btnRetryGameover: document.getElementById('btn-retry-gameover'),
    btnHistoryGameover: document.getElementById('btn-history-gameover'),
    btnMenuGameover: document.getElementById('btn-menu-gameover'),

    // Trophy Screen
    trophyTotalUnlocked: document.getElementById('trophy-total-unlocked'),
    btnClearTrophies: document.getElementById('btn-clear-trophies'),
    btnBackFromTrophies: document.getElementById('btn-back-from-trophies'),
    trophyGrid: document.getElementById('trophy-grid'),

    // Modals
    historyModal: document.getElementById('history-modal'),
    historyModalTitle: document.getElementById('history-modal-title'),
    historyModalSubtitle: document.getElementById('history-modal-subtitle'),
    historySummaryStrip: document.getElementById('history-summary-strip'),
    historySpeedChart: document.getElementById('history-speed-chart'),
    historyChartBars: document.getElementById('history-chart-bars'),
    historyTableBody: document.getElementById('history-table-body'),
    btnCloseHistory: document.getElementById('btn-close-history'),
    btnDoneHistory: document.getElementById('btn-done-history'),
    btnReplayFromHistory: document.getElementById('btn-replay-from-history'),

    confirmClearModal: document.getElementById('confirm-clear-modal'),
    btnCancelClear: document.getElementById('btn-cancel-clear'),
    btnConfirmClear: document.getElementById('btn-confirm-clear')
  };

  const ctx = el.canvas.getContext('2d');

  // ==================== PROGRESSION & UNLOCK LOGIC ====================
  function getStandardCompletedCount() {
    const medals = storage.getAllMedals();
    return LEVELS.filter((l) => l.category === 'standard' && Boolean(medals[l.id])).length;
  }

  function getMasterCompletedCount() {
    const medals = storage.getAllMedals();
    return LEVELS.filter((l) => l.category === 'master' && Boolean(medals[l.id])).length;
  }

  function areMastersUnlocked() {
    return getStandardCompletedCount() === 12;
  }

  function isGrandMasterUnlocked() {
    return areMastersUnlocked() && getMasterCompletedCount() === 3;
  }

  function isLevelUnlocked(level) {
    if (!level) return false;
    if (level.category === 'standard') return true;
    if (level.category === 'master') return areMastersUnlocked();
    if (level.category === 'grand') return isGrandMasterUnlocked();
    return false;
  }

  // ==================== WAVE & EQUATION GENERATORS ====================
  /**
   * Builds waves of equations and row formations according to exact specification:
   * - Standard Levels 1-12: 12 ships covering ×1 to ×12 in 2 waves of 6 ships (2 rows of 3).
   * - Master Levels 1-3: 16 ships in 2 waves of 8, guaranteeing 4 facts per table, displayed on 3 rows ([3, 3, 2]).
   * - Grand Master Level: 36 ships across 3 waves of 12, guaranteeing 3 facts per table, displayed on 3 rows ([4, 4, 4]).
   */
  function buildWavesForLevel(level) {
    if (level.category === 'standard') {
      const t = level.tables[0];
      const wave1Mults = shuffle([1, 2, 3, 4, 5, 10]);
      const wave2Mults = shuffle([6, 7, 8, 9, 11, 12]);
      return [
        {
          rowCounts: [3, 3],
          facts: wave1Mults.map((m) => ({ a: t, b: m, answer: t * m }))
        },
        {
          rowCounts: [3, 3],
          facts: wave2Mults.map((m) => ({ a: t, b: m, answer: t * m }))
        }
      ];
    }

    if (level.category === 'master') {
      const wave1Facts = [];
      const wave2Facts = [];
      level.tables.forEach((t) => {
        const mults = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4);
        wave1Facts.push({ a: t, b: mults[0], answer: t * mults[0] });
        wave1Facts.push({ a: t, b: mults[1], answer: t * mults[1] });
        wave2Facts.push({ a: t, b: mults[2], answer: t * mults[2] });
        wave2Facts.push({ a: t, b: mults[3], answer: t * mults[3] });
      });
      return [
        {
          // 8 ships displayed on 3 rows!
          rowCounts: [3, 3, 2],
          facts: shuffle(wave1Facts)
        },
        {
          // 8 ships displayed on 3 rows!
          rowCounts: [3, 3, 2],
          facts: shuffle(wave2Facts)
        }
      ];
    }

    // Grand Master Level: 12 tables × 3 facts per table = 36 ships across 3 waves of 12
    const waveBuckets = [[], [], []];
    level.tables.forEach((t) => {
      const mults = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3);
      for (let w = 0; w < 3; w++) {
        waveBuckets[w].push({ a: t, b: mults[w], answer: t * mults[w] });
      }
    });

    return waveBuckets.map((facts) => ({
      rowCounts: [4, 4, 4],
      facts: shuffle(facts)
    }));
  }

  function buildBossFacts(level) {
    if (!level.boss) return [];
    const hp = level.boss.hp;
    const facts = [];

    if (level.category === 'standard') {
      const t = level.tables[0];
      // Prioritize meatier multipliers while drawing from this level's times table
      const pool = shuffle([3, 4, 6, 7, 8, 9, 11, 12, 2, 5]).slice(0, hp);
      pool.forEach((m) => facts.push({ a: t, b: m, answer: t * m }));
      return facts;
    }

    if (level.category === 'master') {
      // 2 facts per table across the 4 tables = 8 facts
      level.tables.forEach((t) => {
        const mults = shuffle([3, 4, 6, 7, 8, 9, 11, 12]).slice(0, 2);
        mults.forEach((m) => facts.push({ a: t, b: m, answer: t * m }));
      });
      return shuffle(facts).slice(0, hp);
    }

    // Grand Master Emperor: 1 fact from each table 1..12 = 12 facts
    level.tables.forEach((t) => {
      const candidates = [4, 6, 7, 8, 9, 11, 12];
      const m = candidates[Math.floor(Math.random() * candidates.length)];
      facts.push({ a: t, b: m, answer: t * m });
    });
    return shuffle(facts).slice(0, hp);
  }

  function generateAnswerChoices(a, b, correct) {
    const choices = new Set([correct]);
    const candidates = [
      a * (b - 1),
      a * (b + 1),
      a * (b - 2),
      a * (b + 2),
      (a + 1) * b,
      (a - 1) * b,
      correct + a,
      correct - a,
      correct + b,
      correct - b,
      correct + 1,
      correct - 1,
      correct + 2,
      correct - 2,
      correct + 10,
      correct - 10
    ].filter((n) => Number.isInteger(n) && n >= 1 && n <= 160 && n !== correct);

    const shuffledCandidates = shuffle(candidates);
    for (const c of shuffledCandidates) {
      if (choices.size >= 6) break;
      choices.add(c);
    }

    let fallback = 2;
    while (choices.size < 6) {
      const candidate = Math.max(1, correct + fallback);
      if (!choices.has(candidate)) choices.add(candidate);
      fallback = fallback > 0 ? -fallback : -fallback + 1;
    }

    return Array.from(choices).sort((x, y) => x - y);
  }

  // ==================== GAME STATE ====================
  const starfield = Array.from({ length: 75 }, () => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    size: Math.random() * 1.9 + 0.6,
    speed: Math.random() * 14 + 5,
    alpha: Math.random() * 0.6 + 0.3
  }));

  let selectedLevelId = 'level-1'; // Default to the beginning if no choice is made
  let activeScreen = 'menu';
  let historyModalLevelId = null;

  const game = {
    running: false,
    paused: false,
    level: null,
    waves: [],
    waveIndex: 0,
    ships: [],
    shipIdCounter: 1,
    formationDir: 1,
    marchTimer: 0,

    inBossFight: false,
    boss: null,

    bannerTimer: 0,
    bannerText: '',
    bannerSub: '',

    targetShip: null,
    currentChoices: [],

    playerX: CENTER_X,
    hp: MAX_HP,
    maxHp: MAX_HP,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    wrongCount: 0,
    escapedCount: 0,
    missedFacts: [],

    elapsedMs: 0,
    lastFrameTime: 0,
    screenShake: 0,
    damageFlash: 0,
    healFlash: 0,

    lasers: [],
    enemyBolts: [],
    particles: [],
    floatingTexts: []
  };

  function getMultiplier(streak) {
    if (streak >= 6) return 4;
    if (streak >= 4) return 3;
    if (streak >= 2) return 2;
    return 1;
  }

  function getLiveAccuracy() {
    const total = game.correctCount + game.wrongCount + game.escapedCount;
    if (total === 0) return 100;
    return Math.round((game.correctCount / total) * 1000) / 10;
  }

  function getTotalTargetsForLevel(level) {
    let count = 12;
    if (level.category === 'master') count = 16;
    if (level.category === 'grand') count = 36;
    if (level.boss) count += level.boss.hp;
    return count;
  }

  // ==================== SCREEN NAVIGATION ====================
  function showScreen(name) {
    activeScreen = name;
    Object.entries(el.screens).forEach(([key, node]) => {
      node.classList.toggle('active', key === name);
    });
    el.btnNavMenu.classList.toggle('active', name === 'menu');
    el.btnNavTrophies.classList.toggle('active', name === 'trophy');
    updateTopBarBadges();
  }

  function updateTopBarBadges() {
    const unlockedCount = Object.keys(storage.getAllMedals()).length;
    el.navTrophyCount.textContent = `${unlockedCount}/16`;

    const muted = audio.muted;
    el.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound: ON';
    el.btnMute.setAttribute('aria-pressed', String(muted));
    el.btnMute.classList.toggle('muted', muted);
  }

  // ==================== MENU / MISSION SELECT RENDERING ====================
  function selectMission(levelId) {
    const lvl = LEVEL_MAP[levelId];
    if (!lvl || !isLevelUnlocked(lvl)) return;
    selectedLevelId = levelId;
    renderMissionSelect();
  }

  function renderMissionSelect() {
    // Ensure selectedLevelId is valid & unlocked; otherwise fallback to level-1
    if (!LEVEL_MAP[selectedLevelId] || !isLevelUnlocked(LEVEL_MAP[selectedLevelId])) {
      selectedLevelId = 'level-1';
    }

    const sel = LEVEL_MAP[selectedLevelId];
    el.selectedMissionTitle.textContent = `${sel.title} — ${sel.subtitle}`;
    const waveSummary =
      sel.category === 'standard'
        ? `12 Alien Ships (2 Waves of 6)${sel.boss ? ' + Sector Boss!' : ''}`
        : sel.category === 'master'
          ? `16 Alien Ships (2 Waves of 8 on 3 Rows) + ${sel.boss.name}!`
          : `36 Alien Ships (3 Waves of 12) + ${sel.boss.name}!`;
    el.selectedMissionDesc.textContent = `${waveSummary} • Difficulty: ${sel.difficulty}`;

    const stdDone = getStandardCompletedCount();
    const mstDone = getMasterCompletedCount();
    const mastersOpen = areMastersUnlocked();
    const grandOpen = isGrandMasterUnlocked();

    el.standardProgressBadge.textContent = `${stdDone} / 12 Completed`;

    if (mastersOpen) {
      el.masterProgressBadge.textContent = `🔓 Unlocked (${mstDone} / 3 Completed)`;
      el.masterProgressBadge.classList.remove('locked-badge');
    } else {
      el.masterProgressBadge.textContent = `🔒 Locked (${stdDone}/12 Levels Done)`;
      el.masterProgressBadge.classList.add('locked-badge');
    }

    if (grandOpen) {
      const gmMedal = storage.getMedal('grand-master');
      el.grandProgressBadge.textContent = gmMedal ? '👑 Completed!' : '🔓 Unlocked — Ready!';
      el.grandProgressBadge.classList.remove('locked-badge');
    } else {
      el.grandProgressBadge.textContent = `🔒 Locked (${mstDone}/3 Master Levels Done)`;
      el.grandProgressBadge.classList.add('locked-badge');
    }

    el.standardGrid.innerHTML = '';
    el.masterGrid.innerHTML = '';
    el.grandContainer.innerHTML = '';

    LEVELS.forEach((lvl) => {
      const card = buildLevelCard(lvl);
      if (lvl.category === 'standard') el.standardGrid.appendChild(card);
      else if (lvl.category === 'master') el.masterGrid.appendChild(card);
      else el.grandContainer.appendChild(card);
    });

    updateTopBarBadges();
  }

  function buildLevelCard(lvl) {
    const unlocked = isLevelUnlocked(lvl);
    const medal = storage.getMedal(lvl.id);
    const isSelected = lvl.id === selectedLevelId;

    const card = document.createElement('div');
    card.className = [
      'level-card',
      unlocked ? '' : 'locked',
      medal ? 'completed' : '',
      isSelected ? 'selected' : ''
    ]
      .filter(Boolean)
      .join(' ');
    card.dataset.levelId = lvl.id;

    const waveMeta =
      lvl.category === 'standard'
        ? '2 Waves × 6 Ships (×1–×12)'
        : lvl.category === 'master'
          ? '2 Waves × 8 Ships (3 Rows)'
          : '3 Waves × 12 Ships (All 1–12)';

    const recordHtml = medal
      ? `<span class="best-record-mini">${lvl.medalIcon} Best: ${window.GameStorage.formatDuration(medal.durationMs)}</span>`
      : unlocked
        ? `<span class="best-record-none">No medal yet</span>`
        : `<span class="best-record-none">🔒 Locked</span>`;

    card.innerHTML = `
      <div>
        <div class="level-card-top">
          <span class="level-num">${lvl.title}</span>
          <div class="level-tags">
            ${lvl.boss ? '<span class="boss-chip">👾 BOSS</span>' : ''}
            <span class="diff-chip">${lvl.difficulty}</span>
          </div>
        </div>
        <div class="level-table-title">${lvl.subtitle}</div>
        <div class="level-meta">${waveMeta}</div>
      </div>
      <div class="level-card-footer">
        ${recordHtml}
        ${unlocked ? '<button type="button" class="card-play-btn">▶ Play</button>' : ''}
      </div>
    `;

    if (unlocked) {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-play-btn')) {
          audio.uiClick();
          selectedLevelId = lvl.id;
          startLevel(lvl.id);
          return;
        }
        audio.uiClick();
        selectMission(lvl.id);
      });
    }

    return card;
  }

  // ==================== STARTING & SPAWNING WAVES / BOSSES ====================
  function startLevel(levelId) {
    const lvl = LEVEL_MAP[levelId];
    if (!lvl || !isLevelUnlocked(lvl)) return;

    audio.init();
    selectedLevelId = lvl.id;

    game.running = true;
    game.paused = false;
    game.level = lvl;
    game.waves = buildWavesForLevel(lvl);
    game.waveIndex = 0;
    game.ships = [];
    game.inBossFight = false;
    game.boss = null;
    game.targetShip = null;
    game.currentChoices = [];

    game.playerX = CENTER_X;
    game.hp = MAX_HP;
    game.maxHp = MAX_HP;
    game.score = 0;
    game.streak = 0;
    game.bestStreak = 0;
    game.correctCount = 0;
    game.wrongCount = 0;
    game.escapedCount = 0;
    game.missedFacts = [];

    game.elapsedMs = 0;
    game.screenShake = 0;
    game.damageFlash = 0;
    game.healFlash = 0;
    game.lasers = [];
    game.enemyBolts = [];
    game.particles = [];
    game.floatingTexts = [];

    el.pauseOverlay.classList.add('hidden');
    el.typedInput.value = '';
    el.typedInput.disabled = false;

    showScreen('game');
    spawnWave(0);
    updateHud();

    game.lastFrameTime = performance.now();
  }

  function spawnWave(waveIdx) {
    game.waveIndex = waveIdx;
    game.inBossFight = false;
    game.boss = null;
    game.targetShip = null;
    game.formationDir = 1;
    game.marchTimer = 0;

    const waveDef = game.waves[waveIdx];
    const rowCounts = waveDef.rowCounts;
    const facts = waveDef.facts;
    const ships = [];

    const colSpacing = rowCounts[0] >= 4 ? 156 : 185;
    const rowSpacing = 70;
    const topStartY = 56;

    let factCursor = 0;
    for (let r = 0; r < rowCounts.length; r++) {
      const countInRow = rowCounts[r];
      const rowWidth = (countInRow - 1) * colSpacing;
      const startX = CENTER_X - rowWidth / 2;
      const y = topStartY + r * rowSpacing;

      for (let c = 0; c < countInRow; c++) {
        const fact = facts[factCursor++];
        if (!fact) continue;
        ships.push({
          id: game.shipIdCounter++,
          row: r,
          col: c,
          x: startX + c * colSpacing,
          y,
          width: 102,
          height: 46,
          a: fact.a,
          b: fact.b,
          answer: fact.answer,
          alive: true,
          animPhase: Math.random() * Math.PI * 2,
          spriteVariant: r % 3
        });
      }
    }

    game.ships = ships;
    game.bannerText = `WAVE ${waveIdx + 1} OF ${game.waves.length}`;
    game.bannerSub = `${game.level.title} • ${game.level.subtitle}`;
    game.bannerTimer = 1.1;

    acquireClosestLowestTarget(true);
    updateHud();
  }

  function spawnBoss() {
    const bossCfg = game.level.boss;
    const bossFacts = buildBossFacts(game.level);

    game.ships = [];
    game.targetShip = null;
    game.inBossFight = true;

    game.boss = {
      name: bossCfg.name,
      style: bossCfg.style,
      color: bossCfg.color,
      maxHp: bossCfg.hp,
      hp: bossCfg.hp,
      x: CENTER_X,
      y: 96,
      width: 190,
      height: 86,
      dir: 1,
      speed: bossCfg.speed,
      descentSpeed: bossCfg.descentSpeed,
      chargeSec: bossCfg.chargeSec,
      chargeElapsed: 0,
      facts: bossFacts,
      factIndex: 0,
      hitFlash: 0
    };

    game.bannerText = `⚠️ WARNING: ${bossCfg.name.toUpperCase()} ⚠️`;
    game.bannerSub = 'BOSS BATTLE — Destroy its core before it breaches your shields!';
    game.bannerTimer = 1.6;
    audio.bossWarning();

    refreshTargetControls();
    updateHud();
  }

  // ==================== CLOSEST & LOWEST ALIEN TARGETING ====================
  /**
   * Selects and highlights the alien ship that is LOWEST (closest vertically to bottom)
   * and, among ships at that lowest level, CLOSEST to the player ship at bottom-center.
   * Keeps the acquired ship locked while it remains on the lowest active row so horizontal
   * Space Invaders swaying never swaps the equation while a player is typing.
   */
  function acquireClosestLowestTarget(forceReacquire = false) {
    if (game.inBossFight) {
      refreshTargetControls();
      return;
    }

    const alive = game.ships.filter((s) => s.alive);
    if (alive.length === 0) {
      game.targetShip = null;
      refreshTargetControls();
      return;
    }

    let maxY = -Infinity;
    for (const s of alive) {
      if (s.y > maxY) maxY = s.y;
    }

    // All ships on the lowest surviving row
    const lowestRowShips = alive.filter((s) => Math.abs(s.y - maxY) <= 5);

    if (
      !forceReacquire &&
      game.targetShip &&
      game.targetShip.alive &&
      lowestRowShips.some((s) => s.id === game.targetShip.id)
    ) {
      return;
    }

    // Pick the ship on the lowest row closest to the player defense origin (CENTER_X, PLAYER_Y)
    let bestShip = lowestRowShips[0];
    let bestDist = Math.hypot(bestShip.x - CENTER_X, bestShip.y - PLAYER_Y);

    for (let i = 1; i < lowestRowShips.length; i++) {
      const candidate = lowestRowShips[i];
      const dist = Math.hypot(candidate.x - CENTER_X, candidate.y - PLAYER_Y);
      if (dist < bestDist - 0.5 || (Math.abs(dist - bestDist) <= 0.5 && candidate.x < bestShip.x)) {
        bestShip = candidate;
        bestDist = dist;
      }
    }

    const changed = !game.targetShip || game.targetShip.id !== bestShip.id;
    game.targetShip = bestShip;
    if (changed || forceReacquire) {
      refreshTargetControls();
    }
  }

  function getActiveQuestion() {
    if (game.inBossFight && game.boss && game.boss.hp > 0) {
      const f = game.boss.facts[game.boss.factIndex % game.boss.facts.length];
      return { a: f.a, b: f.b, answer: f.answer, x: game.boss.x, y: game.boss.y };
    }
    if (game.targetShip && game.targetShip.alive) {
      return {
        a: game.targetShip.a,
        b: game.targetShip.b,
        answer: game.targetShip.answer,
        x: game.targetShip.x,
        y: game.targetShip.y
      };
    }
    return null;
  }

  function refreshTargetControls() {
    const q = getActiveQuestion();
    el.answerButtonsGrid.innerHTML = '';

    if (!q) {
      el.hudTargetEquation.textContent = 'Scanning...';
      return;
    }

    el.hudTargetEquation.textContent = `${q.a} × ${q.b} = ?`;
    game.currentChoices = generateAnswerChoices(q.a, q.b, q.answer);

    game.currentChoices.forEach((choiceVal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      btn.textContent = String(choiceVal);
      btn.disabled = game.paused || !game.running;
      btn.addEventListener('click', () => {
        handlePlayerAnswer(choiceVal, 'button', btn);
      });
      el.answerButtonsGrid.appendChild(btn);
    });
  }

  // ==================== PLAYER FIRING & SCORING ====================
  function handlePlayerAnswer(numericValue, inputMethod, clickedBtn = null) {
    if (!game.running || game.paused) return;
    const q = getActiveQuestion();
    if (!q) return;

    const isTyped = inputMethod === 'typed';

    if (numericValue === q.answer) {
      // CORRECT ANSWER!
      game.correctCount++;
      const prevMult = getMultiplier(game.streak);
      game.streak++;
      if (game.streak > game.bestStreak) game.bestStreak = game.streak;
      const mult = getMultiplier(game.streak);

      if (mult > prevMult) {
        audio.streakUp(mult);
      }

      // Fire visual laser from player ship straight to highlighted target
      game.lasers.push({
        x1: game.playerX,
        y1: PLAYER_Y - 18,
        x2: q.x,
        y2: q.y,
        color: isTyped ? '#ffd166' : '#00f5d4',
        width: isTyped ? 5 : 3.2,
        life: 0.2,
        maxLife: 0.2
      });

      if (isTyped) {
        audio.laserTyped();
      } else {
        audio.laserButton();
      }

      // Check 8-hit Streak Shield Repair!
      let shieldNote = '';
      if (game.streak > 0 && game.streak % 8 === 0) {
        if (game.hp < game.maxHp) {
          game.hp++;
          game.healFlash = 0.65;
          audio.shieldRepair();
          spawnExplosion(game.playerX, PLAYER_Y, '#06d6a0', 22);
          shieldNote = ' • 🛡️ +1 HP REPAIRED!';
        } else {
          game.score += POINTS.OVERCHARGE_BONUS;
          game.healFlash = 0.45;
          audio.shieldRepair();
          shieldNote = ` • 🛡️ +${POINTS.OVERCHARGE_BONUS} FULL SHIELD!`;
        }
      }

      if (game.inBossFight && game.boss) {
        const basePts = isTyped ? POINTS.BOSS_TYPED : POINTS.BOSS_BUTTON;
        const gained = basePts * mult;
        game.score += gained;

        game.boss.hp--;
        game.boss.hitFlash = 0.22;
        game.boss.chargeElapsed = 0;
        game.boss.factIndex++;

        spawnExplosion(q.x + (Math.random() - 0.5) * 60, q.y + (Math.random() - 0.5) * 24, game.boss.color, 20);
        addFloatingText(
          q.x,
          q.y - 36,
          `+${gained}${isTyped ? ' TYPED!' : ''}${mult > 1 ? ` (×${mult})` : ''}${shieldNote}`,
          isTyped ? '#ffd166' : '#00f5d4'
        );

        el.typedInput.value = '';

        if (game.boss.hp <= 0) {
          const defeatBonus =
            game.level.category === 'grand' ? POINTS.EMPEROR_DEFEAT_BONUS : POINTS.BOSS_DEFEAT_BONUS;
          game.score += defeatBonus;
          audio.bossExplode();
          spawnExplosion(game.boss.x, game.boss.y, '#ffd166', 55);
          addFloatingText(game.boss.x, game.boss.y, `BOSS DEFEATED! +${defeatBonus}`, '#ffd166');
          updateHud();
          endRun(true);
          return;
        } else {
          audio.bossHit();
          refreshTargetControls();
          updateHud();
        }
      } else if (game.targetShip) {
        const hitShip = game.targetShip;
        const basePts = isTyped ? POINTS.ALIEN_TYPED : POINTS.ALIEN_BUTTON;
        const gained = basePts * mult;
        game.score += gained;

        hitShip.alive = false;
        audio.alienExplode();
        spawnExplosion(hitShip.x, hitShip.y, isTyped ? '#ffd166' : '#00f5d4', 24);
        addFloatingText(
          hitShip.x,
          hitShip.y - 16,
          `+${gained}${isTyped ? ' TYPED!' : ''}${mult > 1 ? ` (×${mult})` : ''}${shieldNote}`,
          isTyped ? '#ffd166' : '#06d6a0'
        );

        el.typedInput.value = '';
        checkWaveProgressAfterShipRemoved();
        updateHud();
      }
    } else {
      // WRONG ANSWER -> Lose 1 HP!
      game.wrongCount++;
      game.missedFacts.push({
        a: q.a,
        b: q.b,
        answer: q.answer,
        given: numericValue,
        reason: 'wrong'
      });
      game.streak = 0;
      game.hp = Math.max(0, game.hp - 1);
      game.screenShake = 0.32;
      game.damageFlash = 0.4;
      audio.wrongAnswer();

      if (clickedBtn) {
        clickedBtn.classList.remove('wrong-shake');
        void clickedBtn.offsetWidth;
        clickedBtn.classList.add('wrong-shake');
      }

      el.typedInput.value = '';
      addFloatingText(game.playerX, PLAYER_Y - 34, `-1 HP! (${numericValue} ✖)`, '#ef476f');
      spawnExplosion(game.playerX, PLAYER_Y, '#ef476f', 16);
      updateHud();

      if (game.hp <= 0) {
        endRun(false, 'Your starfighter lost all of its health points!');
      }
    }
  }

  function checkWaveProgressAfterShipRemoved() {
    const alive = game.ships.filter((s) => s.alive);
    if (alive.length > 0) {
      acquireClosestLowestTarget(true);
      return;
    }

    // Current wave has 0 remaining ships!
    if (game.waveIndex < game.waves.length - 1) {
      audio.waveClear();
      spawnWave(game.waveIndex + 1);
    } else if (game.level.boss) {
      spawnBoss();
    } else {
      endRun(true);
    }
  }

  // ==================== UPDATE LOOP & PHYSICS ====================
  function update(dt) {
    // Animate background stars always
    for (const s of starfield) {
      s.y += s.speed * dt;
      if (s.y > CANVAS_H) {
        s.y = 0;
        s.x = Math.random() * CANVAS_W;
      }
    }

    if (!game.running || game.paused) return;

    // Live Stopwatch advances strictly when game is running and NOT paused
    game.elapsedMs += dt * 1000;
    el.hudTimer.textContent = window.GameStorage.formatDuration(game.elapsedMs);

    if (game.bannerTimer > 0) {
      game.bannerTimer = Math.max(0, game.bannerTimer - dt);
    }
    if (game.screenShake > 0) {
      game.screenShake = Math.max(0, game.screenShake - dt);
    }
    if (game.damageFlash > 0) {
      game.damageFlash = Math.max(0, game.damageFlash - dt);
    }
    if (game.healFlash > 0) {
      game.healFlash = Math.max(0, game.healFlash - dt);
    }

    // Smoothly align player starfighter toward active target horizontally (no manual aiming needed)
    const activeQ = getActiveQuestion();
    const desiredX = activeQ ? Math.max(80, Math.min(CANVAS_W - 80, activeQ.x)) : CENTER_X;
    game.playerX += (desiredX - game.playerX) * Math.min(1, dt * 8);

    // Update lasers, bolts, particles, floating texts
    for (let i = game.lasers.length - 1; i >= 0; i--) {
      game.lasers[i].life -= dt;
      if (game.lasers[i].life <= 0) game.lasers.splice(i, 1);
    }

    for (let i = game.enemyBolts.length - 1; i >= 0; i--) {
      const b = game.enemyBolts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= PLAYER_Y - 10) {
        game.enemyBolts.splice(i, 1);
      }
    }

    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
      const ft = game.floatingTexts[i];
      ft.y -= 32 * dt;
      ft.life -= dt;
      if (ft.life <= 0) game.floatingTexts.splice(i, 1);
    }

    if (game.inBossFight && game.boss) {
      updateBoss(dt);
    } else {
      updateAlienFormation(dt);
    }
  }

  function updateAlienFormation(dt) {
    const alive = game.ships.filter((s) => s.alive);
    if (alive.length === 0) return;

    // Classic Space Invaders slight speed-up as fewer ships remain in wave
    const ratioRemaining = alive.length / Math.max(1, game.ships.length);
    const speedBoost = 1 + (1 - ratioRemaining) * 0.42;
    const vx = game.level.alienSpeed * speedBoost * game.formationDir;

    let hitEdge = false;
    for (const s of alive) {
      s.x += vx * dt;
      s.animPhase += dt * 5;
      if (game.formationDir > 0 && s.x + s.width / 2 >= CANVAS_W - 26) {
        hitEdge = true;
      } else if (game.formationDir < 0 && s.x - s.width / 2 <= 26) {
        hitEdge = true;
      }
    }

    game.marchTimer += dt * speedBoost;
    if (game.marchTimer >= 0.95) {
      game.marchTimer = 0;
      audio.marchStep();
    }

    if (hitEdge) {
      game.formationDir *= -1;
      for (const s of alive) {
        s.y += game.level.stepDown;
      }
    } else {
      // Gentle continuous descent so ships steadily approach the bottom even between wall bounces
      for (const s of alive) {
        s.y += 2.1 * dt;
      }
    }

    // Check if any alive ship reached the bottom defense line!
    const breachedShips = alive.filter((s) => s.y + s.height / 2 >= DEFENSE_LINE_Y);
    if (breachedShips.length > 0) {
      for (const ship of breachedShips) {
        if (!game.running) break;

        const aliveCountBefore = game.ships.filter((s) => s.alive).length;
        const isFinalWave = game.waveIndex >= game.waves.length - 1;
        const isLastAlienShip = isFinalWave && aliveCountBefore === 1;

        ship.alive = false;
        game.escapedCount++;
        game.missedFacts.push({
          a: ship.a,
          b: ship.b,
          answer: ship.answer,
          given: null,
          reason: 'escaped'
        });

        game.streak = 0;
        game.hp = Math.max(0, game.hp - 1);
        game.screenShake = 0.4;
        game.damageFlash = 0.48;
        audio.invaderBreach();
        spawnExplosion(ship.x, DEFENSE_LINE_Y, '#ef476f', 26);
        addFloatingText(ship.x, DEFENSE_LINE_Y - 18, `BREACH! -1 HP (${ship.a}×${ship.b}=${ship.answer})`, '#ef476f');

        updateHud();

        if (game.hp <= 0) {
          endRun(false, 'Alien ships breached your shields and drained all health points!');
          return;
        }

        // Explicit Spec Rule: "If the last alien ship is not destoyed and reaches the bottom, then the player looses the game."
        if (isLastAlienShip) {
          endRun(false, 'The last alien ship was not destroyed and reached the bottom!');
          return;
        }
      }

      if (game.running) {
        checkWaveProgressAfterShipRemoved();
      }
    } else {
      acquireClosestLowestTarget(false);
    }
  }

  function updateBoss(dt) {
    const b = game.boss;
    if (!b) return;

    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);

    b.x += b.speed * b.dir * dt;
    if (b.dir > 0 && b.x + b.width / 2 >= CANVAS_W - 36) {
      b.dir = -1;
    } else if (b.dir < 0 && b.x - b.width / 2 <= 36) {
      b.dir = 1;
    }

    b.y += b.descentSpeed * dt;

    // Boss reaches bottom defense line -> Game Over!
    if (b.y + b.height / 2 >= DEFENSE_LINE_Y) {
      game.hp = 0;
      audio.invaderBreach();
      spawnExplosion(b.x, DEFENSE_LINE_Y, '#ef476f', 45);
      updateHud();
      endRun(false, `${b.name} reached the bottom defense line!`);
      return;
    }

    // Boss plasma cannon charge attack
    b.chargeElapsed += dt;
    if (b.chargeElapsed >= b.chargeSec) {
      b.chargeElapsed = 0;
      const q = getActiveQuestion();
      if (q) {
        game.missedFacts.push({
          a: q.a,
          b: q.b,
          answer: q.answer,
          given: null,
          reason: 'boss-blast'
        });
      }
      game.wrongCount++;
      game.streak = 0;
      game.hp = Math.max(0, game.hp - 1);
      game.screenShake = 0.38;
      game.damageFlash = 0.45;
      audio.invaderBreach();

      const dx = game.playerX - b.x;
      const dy = PLAYER_Y - b.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      game.enemyBolts.push({
        x: b.x,
        y: b.y + 30,
        vx: (dx / len) * 520,
        vy: (dy / len) * 520
      });

      addFloatingText(game.playerX, PLAYER_Y - 36, 'BOSS PLASMA HIT! -1 HP', '#ef476f');
      b.factIndex++;
      refreshTargetControls();
      updateHud();

      if (game.hp <= 0) {
        endRun(false, `${b.name} overwhelmed your starfighter shields!`);
      }
    }
  }

  // ==================== VISUAL EFFECTS & CANVAS RENDERING ====================
  function spawnExplosion(x, y, color, count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 150 + 35;
      game.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.5 + 1.5,
        color,
        life: Math.random() * 0.45 + 0.25,
        maxLife: 0.7
      });
    }
  }

  function addFloatingText(x, y, text, color) {
    game.floatingTexts.push({
      x: Math.max(110, Math.min(CANVAS_W - 110, x)),
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15
    });
  }

  function renderCanvas() {
    ctx.save();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Screen shake transform
    if (game.screenShake > 0) {
      const mag = game.screenShake * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Starfield
    for (const s of starfield) {
      ctx.fillStyle = `rgba(220, 238, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Defense perimeter line
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 71, 111, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(16, DEFENSE_LINE_Y);
    ctx.lineTo(CANVAS_W - 16, DEFENSE_LINE_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(239, 71, 111, 0.72)';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('⚠ SHIELD DEFENSE PERIMETER', CANVAS_W - 22, DEFENSE_LINE_Y - 5);
    ctx.restore();

    if (game.running) {
      // Aiming sight-line from Player Starfighter to Highlighted Target
      const q = getActiveQuestion();
      if (q) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.moveTo(game.playerX, PLAYER_Y - 18);
        ctx.lineTo(q.x, q.y + 18);
        ctx.stroke();
        ctx.restore();
      }

      // Draw Alien Ships (non-targets first, highlighted target on top!)
      for (const ship of game.ships) {
        if (!ship.alive) continue;
        if (game.targetShip && ship.id === game.targetShip.id) continue;
        drawAlienShip(ship, false);
      }
      if (game.targetShip && game.targetShip.alive) {
        drawAlienShip(game.targetShip, true);
      }

      // Draw Boss if in Boss Fight
      if (game.inBossFight && game.boss && game.boss.hp > 0) {
        drawBoss(game.boss);
      }

      // Draw Player Starfighter
      drawPlayerShip(game.playerX, PLAYER_Y);

      // Draw Enemy Plasma Bolts
      for (const b of game.enemyBolts) {
        ctx.save();
        ctx.fillStyle = '#ff4d6d';
        ctx.shadowColor = '#ff4d6d';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Player Lasers
      for (const l of game.lasers) {
        const alpha = Math.max(0, l.life / l.maxLife);
        ctx.save();
        ctx.strokeStyle = l.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = l.width;
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of game.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }

      // Floating Score / Alert Popups
      for (const ft of game.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife + 0.15);
        ctx.font = '800 15px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 6;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      // Wave / Boss Entrance Banner
      if (game.bannerTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(6, 11, 30, 0.82)';
        ctx.fillRect(CANVAS_W / 2 - 250, CANVAS_H / 2 - 38, 500, 72);
        ctx.strokeStyle = '#00f5d4';
        ctx.lineWidth = 2;
        ctx.strokeRect(CANVAS_W / 2 - 250, CANVAS_H / 2 - 38, 500, 72);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd166';
        ctx.font = '900 20px Segoe UI, sans-serif';
        ctx.fillText(game.bannerText, CANVAS_W / 2, CANVAS_H / 2 - 6);
        ctx.fillStyle = '#dbeafe';
        ctx.font = '600 13px Segoe UI, sans-serif';
        ctx.fillText(game.bannerSub, CANVAS_W / 2, CANVAS_H / 2 + 18);
        ctx.restore();
      }

      // Screen Flash Overlays (Damage / Shield Repair)
      if (game.damageFlash > 0) {
        ctx.fillStyle = `rgba(239, 71, 111, ${game.damageFlash * 0.35})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      if (game.healFlash > 0) {
        ctx.fillStyle = `rgba(6, 214, 160, ${game.healFlash * 0.28})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
    }

    ctx.restore();
  }

  function drawAlienShip(ship, isTarget) {
    const { x, y, width, height } = ship;
    const pulse = Math.sin(performance.now() * 0.008) * 0.5 + 0.5;
    const legSwing = Math.sin(ship.animPhase) * 4;

    ctx.save();
    ctx.translate(x, y);

    const palette = ['#3a86ff', '#9b5de5', '#ff6b6b'][ship.spriteVariant];
    const hullColor = isTarget ? '#00f5d4' : palette;

    if (isTarget) {
      // Bright animated lock-on reticle around the closest & lowest alien ship!
      const pad = 10 + pulse * 4;
      const rx = -width / 2 - pad;
      const ry = -height / 2 - pad;
      const rw = width + pad * 2;
      const rh = height + pad * 2;
      const corner = 12;

      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 14;

      // 4 Targeting brackets
      ctx.beginPath();
      ctx.moveTo(rx, ry + corner); ctx.lineTo(rx, ry); ctx.lineTo(rx + corner, ry);
      ctx.moveTo(rx + rw - corner, ry); ctx.lineTo(rx + rw, ry); ctx.lineTo(rx + rw, ry + corner);
      ctx.moveTo(rx, ry + rh - corner); ctx.lineTo(rx, ry + rh); ctx.lineTo(rx + corner, ry + rh);
      ctx.moveTo(rx + rw - corner, ry + rh); ctx.lineTo(rx + rw, ry + rh); ctx.lineTo(rx + rw, ry + rh - corner);
      ctx.stroke();

      // TARGET tag pill below reticle (never overlaps upper rows since target is always lowest)
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-34, ry + rh + 2, 68, 14);
      ctx.fillStyle = '#181000';
      ctx.font = '900 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎯 TARGET', 0, ry + rh + 12.5);
    }

    // Classic Space Invader Antennae & Legs
    ctx.strokeStyle = hullColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -height / 2 + 4);
    ctx.lineTo(-30, -height / 2 - 7);
    ctx.moveTo(22, -height / 2 + 4);
    ctx.lineTo(30, -height / 2 - 7);
    // Thruster legs
    ctx.moveTo(-26, height / 2 - 2);
    ctx.lineTo(-30 + legSwing, height / 2 + 7);
    ctx.moveTo(26, height / 2 - 2);
    ctx.lineTo(30 - legSwing, height / 2 + 7);
    ctx.stroke();

    // Alien Saucer Body
    ctx.fillStyle = isTarget ? 'rgba(6, 38, 52, 0.96)' : 'rgba(14, 23, 56, 0.93)';
    ctx.strokeStyle = hullColor;
    ctx.lineWidth = isTarget ? 2.6 : 1.8;
    if (isTarget) {
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 12;
    }

    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, 11);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glowing Alien Eyes on top rim
    ctx.fillStyle = isTarget ? '#ffd166' : '#ff9ebb';
    ctx.beginPath();
    ctx.arc(-34, -height / 2 + 9, 3, 0, Math.PI * 2);
    ctx.arc(34, -height / 2 + 9, 3, 0, Math.PI * 2);
    ctx.fill();

    // Multiplication Equation Readout
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = isTarget ? '900 18px Segoe UI, sans-serif' : '700 15px Segoe UI, sans-serif';
    ctx.fillStyle = isTarget ? '#ffd166' : '#e2e8f0';
    ctx.fillText(`${ship.a} × ${ship.b}`, 0, 2);

    ctx.restore();
  }

  function drawBoss(boss) {
    const { x, y, width, height } = boss;
    const pulse = Math.sin(performance.now() * 0.009) * 0.5 + 0.5;
    const q = getActiveQuestion();

    ctx.save();
    ctx.translate(x, y);

    // Emperor Crown / Boss Wings
    const mainColor = boss.hitFlash > 0 ? '#ffffff' : boss.color;
    ctx.fillStyle = mainColor;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 18;

    // Wing Stabilizers
    ctx.beginPath();
    ctx.moveTo(-width / 2 - 22, 10);
    ctx.lineTo(-width / 2, -22);
    ctx.lineTo(-width / 2, 26);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width / 2 + 22, 10);
    ctx.lineTo(width / 2, -22);
    ctx.lineTo(width / 2, 26);
    ctx.closePath();
    ctx.fill();

    if (boss.style === 'emperor') {
      // Golden Royal Crown spires for Grand Master Emperor
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-48, -height / 2);
      ctx.lineTo(-34, -height / 2 - 22);
      ctx.lineTo(-16, -height / 2 - 6);
      ctx.lineTo(0, -height / 2 - 28);
      ctx.lineTo(16, -height / 2 - 6);
      ctx.lineTo(34, -height / 2 - 22);
      ctx.lineTo(48, -height / 2);
      ctx.closePath();
      ctx.fill();
    }

    // Armored Core Hull
    ctx.fillStyle = 'rgba(18, 12, 38, 0.96)';
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, 16);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Lock-on corner brackets
    const pad = 10 + pulse * 4;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    const rx = -width / 2 - pad;
    const ry = -height / 2 - pad;
    const rw = width + pad * 2;
    const rh = height + pad * 2;
    ctx.strokeRect(rx, ry, rw, rh);

    // Boss Name & Equation
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9ebb';
    ctx.font = '800 11px Segoe UI, sans-serif';
    ctx.fillText(boss.name.toUpperCase(), 0, -height / 2 + 16);

    if (q) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '900 24px Segoe UI, sans-serif';
      ctx.fillText(`${q.a} × ${q.b} = ?`, 0, 6);
    }

    // Boss Plasma Charge Bar
    const chargePct = Math.min(1, boss.chargeElapsed / boss.chargeSec);
    const barW = width - 36;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(-barW / 2, height / 2 - 15, barW, 7);
    ctx.fillStyle = chargePct > 0.75 ? '#ef476f' : '#00bbf9';
    ctx.fillRect(-barW / 2, height / 2 - 15, barW * chargePct, 7);

    ctx.restore();
  }

  function drawPlayerShip(px, py) {
    ctx.save();
    ctx.translate(px, py);

    // Shield Aura
    ctx.strokeStyle = game.healFlash > 0 ? 'rgba(6, 214, 160, 0.9)' : 'rgba(0, 245, 212, 0.35)';
    ctx.lineWidth = game.healFlash > 0 ? 3.5 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 2, 31, Math.PI, 0);
    ctx.stroke();

    // Engine Thruster Flame
    const flicker = Math.random() * 6;
    ctx.fillStyle = '#ff9e00';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(0, 26 + flicker);
    ctx.lineTo(8, 16);
    ctx.closePath();
    ctx.fill();

    // Starfighter Wings & Fuselage
    ctx.fillStyle = '#00bbf9';
    ctx.strokeStyle = '#e0fbfc';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(26, 15);
    ctx.lineTo(9, 11);
    ctx.lineTo(0, 16);
    ctx.lineTo(-9, 11);
    ctx.lineTo(-26, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Canopy
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(0, -2, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==================== HUD UPDATES & PAUSE ====================
  function updateHud() {
    if (!game.level) return;

    el.hudLevelName.textContent = `${game.level.title} (${game.level.subtitle})`;
    el.hudWaveInfo.textContent = game.inBossFight
      ? `👾 BOSS: ${game.boss.name}`
      : `Wave ${game.waveIndex + 1} / ${game.waves.length}`;

    // Health Hearts
    el.hudHearts.innerHTML = '';
    for (let i = 0; i < game.maxHp; i++) {
      const span = document.createElement('span');
      span.className = `heart-unit ${i < game.hp ? '' : 'lost'}`;
      span.textContent = '❤️';
      el.hudHearts.appendChild(span);
    }
    el.hudHpText.textContent = `${game.hp} / ${game.maxHp} HP`;

    // Score & Live Accuracy
    el.hudScore.textContent = game.score.toLocaleString();
    el.hudAccuracyLive.textContent = `Accuracy: ${getLiveAccuracy()}%`;

    // Streak & 8-Hit Shield Repair Meter
    const mult = getMultiplier(game.streak);
    el.hudMultiplier.textContent = `×${mult}`;
    el.hudMultiplier.className = `multiplier-pill ${mult > 1 ? `mult-${mult}` : ''}`;
    el.hudStreakCount.textContent = `${game.streak} Streak`;

    const repairProgress = game.streak % 8;
    el.hudRepairPips.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const pip = document.createElement('span');
      pip.className = `repair-pip ${i < repairProgress ? 'filled' : ''}`;
      el.hudRepairPips.appendChild(pip);
    }
    el.hudRepairLabel.textContent = `${repairProgress}/8 → +1 HP`;

    // Personal Best Stopwatch Reference
    const existingMedal = storage.getMedal(game.level.id);
    el.hudBestTime.textContent = existingMedal
      ? `Best: ${window.GameStorage.formatDuration(existingMedal.durationMs)}`
      : 'Best: --:--.--';

    // Boss HP Bar
    if (game.inBossFight && game.boss) {
      el.bossHud.classList.remove('hidden');
      el.bossNameLabel.textContent = game.boss.name;
      const pct = Math.max(0, (game.boss.hp / game.boss.maxHp) * 100);
      el.bossHpFill.style.width = `${pct}%`;
      el.bossHpText.textContent = `${game.boss.hp} / ${game.boss.maxHp} HP`;
    } else {
      el.bossHud.classList.add('hidden');
    }
  }

  function setPaused(paused) {
    if (!game.running) return;
    game.paused = Boolean(paused);
    el.pauseOverlay.classList.toggle('hidden', !game.paused);
    el.btnPause.textContent = game.paused ? '▶ Resume' : '⏸ Pause';

    if (game.paused) {
      el.pauseTimeLabel.textContent = window.GameStorage.formatDuration(game.elapsedMs);
      el.pauseScoreLabel.textContent = game.score.toLocaleString();
      el.typedInput.disabled = true;
    } else {
      el.typedInput.disabled = false;
      game.lastFrameTime = performance.now();
    }

    // Disable/enable answer buttons while paused
    el.answerButtonsGrid.querySelectorAll('button').forEach((b) => {
      b.disabled = game.paused;
    });
  }

  // ==================== END OF RUN (VICTORY & GAME OVER) ====================
  function renderMissedFacts(container) {
    container.innerHTML = '';
    if (game.missedFacts.length === 0) {
      const badge = document.createElement('div');
      badge.className = 'perfect-facts-badge';
      badge.textContent = '🌟 100% Spotless — Zero Missed Multiplication Facts!';
      container.appendChild(badge);
      return;
    }

    // Deduplicate by equation key while showing helpful context
    const seen = new Map();
    game.missedFacts.forEach((item) => {
      const key = `${item.a}x${item.b}`;
      if (!seen.has(key)) {
        seen.set(key, { ...item, count: 1 });
      } else {
        seen.get(key).count++;
      }
    });

    seen.forEach((m) => {
      const pill = document.createElement('div');
      pill.className = 'missed-fact-pill';
      const detail =
        m.reason === 'wrong'
          ? `(Answered ${m.given})`
          : m.reason === 'boss-blast'
            ? '(Boss Timed Shot)'
            : '(Reached Bottom)';
      pill.innerHTML = `<strong>${m.a} × ${m.b} = ${m.answer}</strong><span class="missed-fact-note">${detail}${m.count > 1 ? ` ×${m.count}` : ''}</span>`;
      container.appendChild(pill);
    });
  }

  function endRun(completed, failReason = null) {
    if (!game.running) return;
    game.running = false;
    game.paused = false;
    el.pauseOverlay.classList.add('hidden');

    const mastersBefore = areMastersUnlocked();
    const grandBefore = isGrandMasterUnlocked();

    const accuracy = getLiveAccuracy();
    const targetCount = getTotalTargetsForLevel(game.level);

    const recordResult = storage.recordRun({
      levelId: game.level.id,
      completed,
      durationMs: game.elapsedMs,
      score: game.score,
      accuracy,
      targetCount,
      failReason
    });

    const mastersAfter = areMastersUnlocked();
    const grandAfter = isGrandMasterUnlocked();

    if (completed) {
      if (recordResult.beatBestTime) {
        audio.newRecordFanfare();
      } else {
        audio.levelCompleteFanfare();
      }

      // Populate Victory & Medal Award Screen
      el.newRecordBanner.classList.toggle('hidden', !recordResult.beatBestTime);

      const newlyUnlockedMessages = [];
      if (!mastersBefore && mastersAfter) {
        newlyUnlockedMessages.push('🔓 ALL 12 LEVELS COMPLETE! Master Levels 1, 2 & 3 are now UNLOCKED!');
      }
      if (!grandBefore && grandAfter) {
        newlyUnlockedMessages.push('👑 ALL MASTER LEVELS COMPLETE! The GRAND MASTER LEVEL is now UNLOCKED!');
      }
      if (newlyUnlockedMessages.length > 0) {
        el.unlockAnnouncement.textContent = newlyUnlockedMessages.join(' ');
        el.unlockAnnouncement.classList.remove('hidden');
      } else {
        el.unlockAnnouncement.classList.add('hidden');
      }

      el.victoryHeading.textContent =
        game.level.id === 'grand-master' ? '👑 GALACTIC EMPEROR DEFEATED! 👑' : 'MISSION ACCOMPLISHED!';
      el.victorySubtitle.textContent = `${game.level.title} (${game.level.subtitle}) Cleared!`;

      const medal = recordResult.medal;
      const tierLower = (medal.tier || 'GOLD').toLowerCase();
      el.victoryMedalGraphic.className = `medal-emblem tier-${tierLower}`;
      el.victoryMedalIcon.textContent = game.level.medalIcon;
      el.victoryMedalTier.textContent = medal.tier;
      el.victoryMedalName.textContent = game.level.medalName;

      el.victorySpeed.textContent = window.GameStorage.formatDuration(recordResult.entry.durationMs);
      if (recordResult.isFirstMedal) {
        el.victorySpeedDelta.textContent = '🏅 First Medal Earned!';
        el.victorySpeedDelta.style.color = '#06d6a0';
      } else if (recordResult.beatBestTime) {
        const savedSec = ((recordResult.previousBestMs - recordResult.entry.durationMs) / 1000).toFixed(2);
        el.victorySpeedDelta.textContent = `⚡ Beat Best Record by ${savedSec}s!`;
        el.victorySpeedDelta.style.color = '#ffd166';
      } else {
        el.victorySpeedDelta.textContent = `Personal Best: ${window.GameStorage.formatDuration(medal.durationMs)}`;
        el.victorySpeedDelta.style.color = '#9eb0d9';
      }

      el.victoryScore.textContent = recordResult.entry.score.toLocaleString();
      el.victoryAccuracy.textContent = `${recordResult.entry.accuracy}%`;
      el.victoryDatetime.textContent = recordResult.entry.dateText;

      renderMissedFacts(el.victoryMissedList);

      // Next Level button availability
      const currentIdx = LEVELS.findIndex((l) => l.id === game.level.id);
      const nextLvl = currentIdx >= 0 && currentIdx + 1 < LEVELS.length ? LEVELS[currentIdx + 1] : null;
      if (nextLvl && isLevelUnlocked(nextLvl)) {
        el.btnNextLevel.classList.remove('hidden');
        el.btnNextLevel.textContent = `⏭ Next: ${nextLvl.title} (${nextLvl.subtitle})`;
        el.btnNextLevel.onclick = () => {
          audio.uiClick();
          startLevel(nextLvl.id);
        };
      } else {
        el.btnNextLevel.classList.add('hidden');
      }

      showScreen('victory');
    } else {
      audio.gameOverTune();
      el.gameoverReason.textContent = failReason || 'Mission failed!';
      el.gameoverTime.textContent = window.GameStorage.formatDuration(recordResult.entry.durationMs);
      el.gameoverScore.textContent = recordResult.entry.score.toLocaleString();
      el.gameoverAccuracy.textContent = `${recordResult.entry.accuracy}%`;
      el.gameoverStreak.textContent = String(game.bestStreak);

      renderMissedFacts(el.gameoverMissedList);
      showScreen('gameover');
    }
  }

  // ==================== TROPHY ROOM & MEDAL RUN HISTORY ====================
  function renderTrophyRoom() {
    const medals = storage.getAllMedals();
    const unlockedCount = Object.keys(medals).length;
    el.trophyTotalUnlocked.textContent = `${unlockedCount} / ${LEVELS.length}`;
    el.trophyGrid.innerHTML = '';

    LEVELS.forEach((lvl) => {
      const medal = medals[lvl.id] || null;
      const runs = storage.getHistory(lvl.id);
      const unlockedToPlay = isLevelUnlocked(lvl);

      const card = document.createElement('div');
      card.className = `trophy-card ${medal ? '' : 'locked-medal'}`;

      const detailsHtml = medal
        ? `
          <div class="trophy-stats-list">
            <div class="trophy-stat-item">
              <small>Fastest Speed</small>
              <strong class="mono">${window.GameStorage.formatDuration(medal.durationMs)}</strong>
            </div>
            <div class="trophy-stat-item">
              <small>Record Score</small>
              <strong>${medal.score.toLocaleString()}</strong>
            </div>
            <div class="trophy-stat-item">
              <small>Accuracy</small>
              <strong>${medal.accuracy}% (${medal.tier})</strong>
            </div>
            <div class="trophy-stat-item">
              <small>Total Runs</small>
              <strong>${runs.length}</strong>
            </div>
            <div class="trophy-stat-item full-span">
              <small>Completed Date &amp; Time</small>
              <strong>${medal.completedAtText}</strong>
            </div>
          </div>
        `
        : `
          <div class="trophy-locked-msg">
            🔒 Medal Not Yet Earned<br/>
            <small>${runs.length > 0 ? `${runs.length} attempt(s) logged` : 'Complete this mission to unlock its medal!'}</small>
          </div>
        `;

      card.innerHTML = `
        <div>
          <div class="trophy-card-head">
            <div class="trophy-mini-badge">${medal ? lvl.medalIcon : '🔒'}</div>
            <div class="trophy-title-group">
              <h4>${lvl.medalName}</h4>
              <span>${lvl.title} • ${lvl.subtitle}</span>
            </div>
          </div>
        </div>
        ${detailsHtml}
        <div class="trophy-card-actions">
          <button type="button" class="secondary-btn btn-card-history">📜 History (${runs.length})</button>
          ${
            unlockedToPlay
              ? `<button type="button" class="primary-cta-btn btn-card-replay">${medal ? '🔄 Replay' : '▶ Play'}</button>`
              : ''
          }
        </div>
      `;

      card.querySelector('.btn-card-history').addEventListener('click', () => {
        audio.uiClick();
        openHistoryModal(lvl.id);
      });

      const replayBtn = card.querySelector('.btn-card-replay');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => {
          audio.uiClick();
          startLevel(lvl.id);
        });
      }

      el.trophyGrid.appendChild(card);
    });

    updateTopBarBadges();
  }

  function openHistoryModal(levelId) {
    const lvl = LEVEL_MAP[levelId];
    if (!lvl) return;
    historyModalLevelId = levelId;

    const runs = storage.getHistory(levelId);
    const completedRuns = runs.filter((r) => r.completed);

    // Determine fastest completed run
    let fastestRunNumber = null;
    let fastestMs = Infinity;
    completedRuns.forEach((r) => {
      if (r.durationMs < fastestMs) {
        fastestMs = r.durationMs;
        fastestRunNumber = r.runNumber;
      }
    });

    el.historyModalTitle.textContent = `📜 ${lvl.medalName} — Run History`;
    el.historyModalSubtitle.textContent = `${lvl.title} (${lvl.subtitle}) • Includes both completed speeds and failed attempts`;

    el.historySummaryStrip.innerHTML = `
      <div class="summary-chip">Total Runs: <strong>${runs.length}</strong></div>
      <div class="summary-chip">Completed: <strong>${completedRuns.length}</strong></div>
      <div class="summary-chip">Failed: <strong>${runs.length - completedRuns.length}</strong></div>
      <div class="summary-chip">Fastest Speed: <strong class="mono">${
        fastestRunNumber !== null ? window.GameStorage.formatDuration(fastestMs) : '--:--.--'
      }</strong></div>
    `;

    // Speed Improvement Bar Chart for completed runs
    if (completedRuns.length >= 1) {
      el.historySpeedChart.classList.remove('hidden');
      el.historyChartBars.innerHTML = '';
      const maxDur = Math.max(...completedRuns.map((r) => r.durationMs), 1);

      completedRuns.forEach((r) => {
        const heightPct = Math.max(18, Math.round((r.durationMs / maxDur) * 48));
        const col = document.createElement('div');
        col.className = 'chart-col';
        col.title = `Run #${r.runNumber}: ${window.GameStorage.formatDuration(r.durationMs)}`;
        col.innerHTML = `
          <div class="chart-bar ${r.runNumber === fastestRunNumber ? 'fastest' : ''}" style="height:${heightPct}px"></div>
          <span class="chart-lbl">#${r.runNumber}</span>
        `;
        el.historyChartBars.appendChild(col);
      });
    } else {
      el.historySpeedChart.classList.add('hidden');
    }

    // Populate History Table (newest or chronological — chronological #1, #2, #3 makes speed progression crystal clear!)
    el.historyTableBody.innerHTML = '';
    if (runs.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="6" style="text-align:center;color:#9eb0d9;padding:20px;">No runs recorded yet for this mission. Play a round to start tracking your speed!</td>`;
      el.historyTableBody.appendChild(tr);
    } else {
      runs.forEach((r) => {
        const isFastest = r.completed && r.runNumber === fastestRunNumber;
        const tr = document.createElement('tr');
        if (isFastest) tr.classList.add('fastest-row');

        const speedCell = r.completed
          ? `<span class="mono">${window.GameStorage.formatDuration(r.durationMs)}</span>${
              isFastest ? '<span class="fastest-tag">⚡ FASTEST</span>' : ''
            }`
          : `<span class="failed-tag">❌ FAILED</span> <span class="mono" style="opacity:0.75;">(${window.GameStorage.formatDuration(
              r.durationMs
            )})</span>`;

        let vsPrevHtml = '—';
        if (r.completed) {
          if (r.vsPreviousMs === null || r.vsPreviousMs === undefined) {
            vsPrevHtml = '<span style="color:#9eb0d9;">First Clear</span>';
          } else if (r.vsPreviousMs < -10) {
            vsPrevHtml = `<span class="delta-faster">${window.GameStorage.formatDeltaSeconds(r.vsPreviousMs)}</span>`;
          } else if (r.vsPreviousMs > 10) {
            vsPrevHtml = `<span class="delta-slower">${window.GameStorage.formatDeltaSeconds(r.vsPreviousMs)}</span>`;
          } else {
            vsPrevHtml = '<span>0.00s (Tied)</span>';
          }
        } else {
          vsPrevHtml = '<span style="color:#9eb0d9;">— (Failed)</span>';
        }

        tr.innerHTML = `
          <td><strong>#${r.runNumber}</strong></td>
          <td>${speedCell}</td>
          <td>${vsPrevHtml}</td>
          <td>${r.accuracy}%</td>
          <td>${r.score.toLocaleString()}</td>
          <td>${r.dateText}</td>
        `;
        el.historyTableBody.appendChild(tr);
      });
    }

    const canPlay = isLevelUnlocked(lvl);
    el.btnReplayFromHistory.classList.toggle('hidden', !canPlay);
    el.historyModal.classList.remove('hidden');
  }

  function closeHistoryModal() {
    el.historyModal.classList.add('hidden');
    historyModalLevelId = null;
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    el.brandHome.addEventListener('click', () => {
      if (game.running) setPaused(true);
      game.running = false;
      renderMissionSelect();
      showScreen('menu');
    });

    el.btnNavMenu.addEventListener('click', () => {
      audio.uiClick();
      if (game.running) {
        setPaused(true);
        return;
      }
      renderMissionSelect();
      showScreen('menu');
    });

    el.btnNavTrophies.addEventListener('click', () => {
      audio.uiClick();
      if (game.running) {
        setPaused(true);
        return;
      }
      renderTrophyRoom();
      showScreen('trophy');
    });

    el.btnMute.addEventListener('click', () => {
      const muted = audio.toggleMute();
      storage.setMuted(muted);
      updateTopBarBadges();
    });

    el.btnStartSelected.addEventListener('click', () => {
      audio.uiClick();
      startLevel(selectedLevelId || 'level-1');
    });

    // Gameplay Controls
    el.btnPause.addEventListener('click', () => {
      audio.uiClick();
      setPaused(!game.paused);
    });

    el.btnQuitGame.addEventListener('click', () => {
      audio.uiClick();
      game.running = false;
      game.paused = false;
      renderMissionSelect();
      showScreen('menu');
    });

    el.btnResume.addEventListener('click', () => {
      audio.uiClick();
      setPaused(false);
    });

    el.btnRestartPaused.addEventListener('click', () => {
      audio.uiClick();
      if (game.level) startLevel(game.level.id);
    });

    el.btnMenuPaused.addEventListener('click', () => {
      audio.uiClick();
      game.running = false;
      game.paused = false;
      renderMissionSelect();
      showScreen('menu');
    });

    // Typed Answer Input Form
    el.typedInput.addEventListener('input', () => {
      el.typedInput.value = el.typedInput.value.replace(/\D/g, '').slice(0, 4);
    });

    el.btnClearTyped.addEventListener('click', () => {
      el.typedInput.value = '';
      el.typedInput.focus();
    });

    el.typedForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitTypedAnswer();
    });

    // Global Keyboard Support (type numbers & press Enter without needing to click input first!)
    window.addEventListener('keydown', (e) => {
      // Close modals on Escape
      if (!el.historyModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeHistoryModal();
        return;
      }
      if (!el.confirmClearModal.classList.contains('hidden')) {
        if (e.key === 'Escape') el.confirmClearModal.classList.add('hidden');
        return;
      }

      if (activeScreen !== 'game' || !game.running) return;

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused(!game.paused);
        return;
      }

      if (game.paused) {
        if (e.key === 'Escape') setPaused(false);
        return;
      }

      const inputFocused = document.activeElement === el.typedInput;
      if (!inputFocused) {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          if (el.typedInput.value.length < 4) {
            el.typedInput.value += e.key;
          }
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          el.typedInput.value = el.typedInput.value.slice(0, -1);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          el.typedInput.value = '';
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitTypedAnswer();
        }
      } else if (e.key === 'Escape') {
        el.typedInput.value = '';
      }
    });

    // Auto-pause stopwatch if browser tab is hidden during gameplay
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.running && !game.paused) {
        setPaused(true);
      }
    });

    // Victory & Game Over Buttons
    el.btnReplayVictory.addEventListener('click', () => {
      audio.uiClick();
      if (game.level) startLevel(game.level.id);
    });

    el.btnHistoryVictory.addEventListener('click', () => {
      audio.uiClick();
      if (game.level) openHistoryModal(game.level.id);
    });

    el.btnTrophiesVictory.addEventListener('click', () => {
      audio.uiClick();
      renderTrophyRoom();
      showScreen('trophy');
    });

    el.btnMenuVictory.addEventListener('click', () => {
      audio.uiClick();
      renderMissionSelect();
      showScreen('menu');
    });

    el.btnRetryGameover.addEventListener('click', () => {
      audio.uiClick();
      if (game.level) startLevel(game.level.id);
    });

    el.btnHistoryGameover.addEventListener('click', () => {
      audio.uiClick();
      if (game.level) openHistoryModal(game.level.id);
    });

    el.btnMenuGameover.addEventListener('click', () => {
      audio.uiClick();
      renderMissionSelect();
      showScreen('menu');
    });

    // Trophy Room & Modals
    el.btnBackFromTrophies.addEventListener('click', () => {
      audio.uiClick();
      renderMissionSelect();
      showScreen('menu');
    });

    el.btnClearTrophies.addEventListener('click', () => {
      audio.uiClick();
      el.confirmClearModal.classList.remove('hidden');
    });

    el.btnCancelClear.addEventListener('click', () => {
      audio.uiClick();
      el.confirmClearModal.classList.add('hidden');
    });

    el.btnConfirmClear.addEventListener('click', () => {
      audio.uiClick();
      storage.clearTrophyRoom();
      selectedLevelId = 'level-1';
      el.confirmClearModal.classList.add('hidden');
      renderTrophyRoom();
      renderMissionSelect();
    });

    el.btnCloseHistory.addEventListener('click', closeHistoryModal);
    el.btnDoneHistory.addEventListener('click', closeHistoryModal);
    el.historyModal.addEventListener('click', (e) => {
      if (e.target === el.historyModal) closeHistoryModal();
    });

    el.btnReplayFromHistory.addEventListener('click', () => {
      const targetId = historyModalLevelId;
      closeHistoryModal();
      if (targetId) {
        audio.uiClick();
        startLevel(targetId);
      }
    });
  }

  function submitTypedAnswer() {
    if (!game.running || game.paused) return;
    const raw = el.typedInput.value.trim();
    if (!raw) return;
    const val = parseInt(raw, 10);
    if (Number.isNaN(val)) return;
    handlePlayerAnswer(val, 'typed', null);
  }

  // ==================== MAIN ANIMATION LOOP ====================
  function frameLoop(now) {
    if (!game.lastFrameTime) game.lastFrameTime = now;
    const rawDt = (now - game.lastFrameTime) / 1000;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    game.lastFrameTime = now;

    update(dt);
    renderCanvas();

    window.requestAnimationFrame(frameLoop);
  }

  // Boot
  bindEvents();
  renderMissionSelect();
  showScreen('menu');
  window.requestAnimationFrame(frameLoop);
})();

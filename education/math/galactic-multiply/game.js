(() => {
  'use strict';

  /* =========================================================================
   * 1. STAGE & LEVEL SPECIFICATIONS
   *    - Levels 1–12 ordered by pedagogical times-table difficulty:
   *      [1, 2, 3, 5, 10, 4, 11, 9, 6, 7, 8, 12]
   *      (Level 1 = ×1, Level 2 = ×2, Level 3 = ×3, scaling up to ×12)
   *    - Bosses appear after alien waves on Levels 3, 6, 9, 12
   *    - Master Levels 1–3: unlocked after L1–L12; 16 ships (2 waves of 8 on
   *      3 rows, 4 facts per table) + unique Master Bosses
   *    - Grand Master Level: unlocked after M1–M3; tables 1–12, 3 waves of 12
   *      (36 ships = 3 facts per table) + Emperor Boss
   * ========================================================================= */
  const DIFFICULTY_TABLES = [1, 2, 3, 5, 10, 4, 11, 9, 6, 7, 8, 12];

  const SECTOR_TITLES = {
    1: 'Star Cadet Orbit',
    2: 'Twin Blaster Belt',
    3: 'Tri-Star Nebula',
    5: 'High-Five Comet',
    10: 'Deca-Warp Gate',
    4: 'Quad-Core Frontier',
    11: 'Twin-Pillar Pulsar',
    9: 'Nine-Ring Nova',
    6: 'Hexa-Storm Sector',
    7: 'Prism-Seven Rift',
    8: 'Octo-Gravity Well',
    12: 'Dozen Titan Core'
  };

  const STANDARD_BOSSES = {
    3: { name: 'Tri-Claw Mothership', hp: 6, color: '#ff5d7a', accent: '#ffd147', variant: 'triclaw' },
    6: { name: 'Quad-Reactor Dreadnought', hp: 7, color: '#ff8547', accent: '#38e8ff', variant: 'quad' },
    9: { name: 'Hexa-Vortex Warship', hp: 8, color: '#c45bff', accent: '#3dff9e', variant: 'hexa' },
    12: { name: 'Dozen Star-Fortress', hp: 10, color: '#ff3b6b', accent: '#ffd147', variant: 'fortress' }
  };

  const STAGES = [];

  // Build Levels 1 to 12
  DIFFICULTY_TABLES.forEach((table, idx) => {
    const levelNum = idx + 1;
    const boss = STANDARD_BOSSES[levelNum] || null;
    STAGES.push({
      id: `L${levelNum}`,
      tier: 'standard',
      order: levelNum,
      shortLabel: `Level ${levelNum}`,
      title: `Level ${levelNum} (×${table} Table)`,
      subtitle: SECTOR_TITLES[table],
      medalName: `Level ${levelNum} ×${table} Star Medal`,
      medalHue: (idx * 30) % 360,
      tables: [table],
      waveCount: 2,
      shipsPerWave: 6,
      // Speed gently scales with level (1 -> 12)
      marchSpeed: 42 + idx * 4.5,
      stepDown: 22 + Math.floor(idx * 0.7),
      boss
    });
  });

  // Build Master Levels 1 to 3
  const MASTER_DEFS = [
    {
      id: 'M1',
      num: 1,
      tables: [1, 2, 3, 4],
      subtitle: 'Tables 1–4 • 16 Ships on 3 Rows',
      medalName: 'Master I Chrono Crest',
      medalHue: 265,
      marchSpeed: 76,
      stepDown: 25,
      boss: { name: 'Chrono-Quad Hydra', hp: 8, color: '#9d6bff', accent: '#38e8ff', variant: 'hydra' }
    },
    {
      id: 'M2',
      num: 2,
      tables: [5, 6, 7, 8],
      subtitle: 'Tables 5–8 • 16 Ships on 3 Rows',
      medalName: 'Master II Nebula Crest',
      medalHue: 295,
      marchSpeed: 82,
      stepDown: 26,
      boss: { name: 'Nebula Octo-Kraken', hp: 10, color: '#ff4fd8', accent: '#ffd147', variant: 'kraken' }
    },
    {
      id: 'M3',
      num: 3,
      tables: [9, 10, 11, 12],
      subtitle: 'Tables 9–12 • 16 Ships on 3 Rows',
      medalName: 'Master III Omega Crest',
      medalHue: 335,
      marchSpeed: 88,
      stepDown: 27,
      boss: { name: 'Void Titan Omega', hp: 12, color: '#ff4769', accent: '#38e8ff', variant: 'omega' }
    }
  ];

  MASTER_DEFS.forEach((m, idx) => {
    STAGES.push({
      id: m.id,
      tier: 'master',
      order: 13 + idx,
      shortLabel: `Master ${m.num}`,
      title: `Master Level ${m.num} (Tables ${m.tables[0]}–${m.tables[3]})`,
      subtitle: m.subtitle,
      medalName: m.medalName,
      medalHue: m.medalHue,
      tables: m.tables,
      waveCount: 2,
      shipsPerWave: 8,
      marchSpeed: m.marchSpeed,
      stepDown: m.stepDown,
      boss: m.boss
    });
  });

  // Build Grand Master Level
  STAGES.push({
    id: 'GM',
    tier: 'grand',
    order: 16,
    shortLabel: 'Grand Master',
    title: 'Grand Master Level (All Tables 1–12)',
    subtitle: '36 Ships in 3 Waves • Galactic Emperor Boss',
    medalName: 'Grand Master Emperor Crown',
    medalHue: 45,
    tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    waveCount: 3,
    shipsPerWave: 12,
    marchSpeed: 92,
    stepDown: 26,
    boss: { name: 'Emperor Multiplicon XII', hp: 15, color: '#ffd147', accent: '#ff4fd8', variant: 'emperor' }
  });

  const STAGE_MAP = Object.fromEntries(STAGES.map((s) => [s.id, s]));

  /* =========================================================================
   * 2. PERSISTENCE (TROPHY ROOM & SETTINGS IN LOCALSTORAGE)
   * ========================================================================= */
  const STORAGE_KEY = 'galacticMathInvaders_save_v1';

  function createDefaultSave() {
    return {
      muted: false,
      medals: {}
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        medals: parsed.medals && typeof parsed.medals === 'object' ? parsed.medals : {}
      };
    } catch {
      return createDefaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  let saveData = loadSave();

  function areAllStandardCompleted() {
    for (let i = 1; i <= 12; i++) {
      if (!saveData.medals[`L${i}`]) return false;
    }
    return true;
  }

  function areAllMastersCompleted() {
    return Boolean(
      areAllStandardCompleted() &&
      saveData.medals.M1 &&
      saveData.medals.M2 &&
      saveData.medals.M3
    );
  }

  function isStageUnlocked(stage) {
    if (stage.tier === 'standard') return true;
    if (stage.tier === 'master') return areAllStandardCompleted();
    if (stage.tier === 'grand') return areAllMastersCompleted();
    return false;
  }

  /* =========================================================================
   * 3. RETRO ARCADE WEB AUDIO SYNTHESIZER (ZERO EXTERNAL FILES)
   * ========================================================================= */
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = saveData.muted;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      saveData.muted = this.muted;
      persistSave();
    }

    tone(freqStart, freqEnd, duration, type = 'square', gainPeak = 0.14, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    noise(duration, filterFreq = 900, gainPeak = 0.18, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, t0);
      filter.frequency.exponentialRampToValueAtTime(140, t0 + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    }

    laser() {
      this.tone(980, 210, 0.13, 'sawtooth', 0.13);
      this.tone(1320, 320, 0.09, 'square', 0.08);
    }

    explosion() {
      this.noise(0.24, 950, 0.2);
      this.tone(220, 55, 0.22, 'triangle', 0.16);
    }

    bossHit() {
      this.noise(0.2, 1300, 0.18);
      this.tone(360, 110, 0.18, 'sawtooth', 0.16);
      this.tone(520, 780, 0.12, 'square', 0.1, 0.05);
    }

    bossDefeated() {
      for (let i = 0; i < 5; i++) {
        this.noise(0.28, 1100 - i * 130, 0.22, i * 0.11);
        this.tone(300 - i * 35, 45, 0.26, 'sawtooth', 0.16, i * 0.11);
      }
    }

    wrong() {
      this.tone(190, 135, 0.18, 'sawtooth', 0.16, 0);
      this.tone(145, 95, 0.24, 'sawtooth', 0.16, 0.14);
    }

    breach() {
      this.noise(0.32, 520, 0.24);
      this.tone(260, 70, 0.32, 'square', 0.17);
    }

    bossWarning() {
      for (let i = 0; i < 3; i++) {
        this.tone(440, 680, 0.18, 'sawtooth', 0.13, i * 0.26);
        this.tone(680, 440, 0.18, 'sawtooth', 0.13, i * 0.26 + 0.13);
      }
    }

    streakUp(mult) {
      const base = 440 + mult * 90;
      this.tone(base, base * 1.25, 0.1, 'triangle', 0.12, 0);
    }

    shieldRepair() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n, n, 0.13, 'triangle', 0.15, idx * 0.08);
      });
    }

    levelFanfare() {
      const seq = [
        [523.25, 0.12, 0.0],
        [659.25, 0.12, 0.13],
        [783.99, 0.12, 0.26],
        [1046.5, 0.34, 0.39],
        [783.99, 0.12, 0.76],
        [1046.5, 0.45, 0.9]
      ];
      seq.forEach(([f, d, t]) => {
        this.tone(f, f, d, 'square', 0.13, t);
        this.tone(f * 0.5, f * 0.5, d, 'triangle', 0.1, t);
      });
    }

    newRecordFanfare() {
      const seq = [
        [523.25, 0.1, 0.0],
        [659.25, 0.1, 0.11],
        [783.99, 0.1, 0.22],
        [1046.5, 0.14, 0.33],
        [987.77, 0.1, 0.49],
        [1046.5, 0.14, 0.6],
        [1318.5, 0.18, 0.76],
        [1567.98, 0.52, 0.96]
      ];
      seq.forEach(([f, d, t]) => {
        this.tone(f, f, d, 'square', 0.14, t);
        this.tone(f * 0.5, f * 0.5, d, 'triangle', 0.11, t);
      });
    }

    gameOver() {
      const seq = [
        [392.0, 0.2, 0.0],
        [369.99, 0.2, 0.22],
        [349.23, 0.2, 0.44],
        [261.63, 0.55, 0.66]
      ];
      seq.forEach(([f, d, t]) => {
        this.tone(f, f * 0.96, d, 'sawtooth', 0.13, t);
      });
    }

    marchTick(stepToggle) {
      this.tone(stepToggle ? 110 : 92, stepToggle ? 105 : 88, 0.045, 'square', 0.035);
    }
  }

  const sfx = new RetroAudio();

  /* =========================================================================
   * 4. UTILITY HELPERS & SVG MEDAL GENERATOR
   * ========================================================================= */
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTimeLive(ms) {
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
  }

  function formatTimePrecise(ms) {
    const totalHundredths = Math.round(ms / 10);
    const hundredths = totalHundredths % 100;
    const totalSec = Math.floor(totalHundredths / 100);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  function renderMedalSVG(stage, earned = true, size = 84) {
    const hue = stage.medalHue;
    const mainFill = earned ? `hsl(${hue}, 88%, 58%)` : '#2a3558';
    const rimFill = earned
      ? stage.tier === 'grand'
        ? '#ffd147'
        : stage.tier === 'master'
          ? '#d6b4ff'
          : '#ffe082'
      : '#42507c';
    const ribbonLeft = earned ? '#ff4769' : '#323e63';
    const ribbonRight = earned ? '#38b6ff' : '#283354';
    const badgeText =
      stage.tier === 'grand'
        ? 'GM'
        : stage.tier === 'master'
          ? stage.id
          : `×${stage.tables[0]}`;

    const crownMarkup =
      stage.tier === 'grand'
        ? `<polygon points="34,24 41,12 50,21 59,12 66,24" fill="${earned ? '#ffd147' : '#4a5782'}" stroke="#151c38" stroke-width="2"/>`
        : '';

    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${stage.medalName}">
        <polygon points="32,4 48,4 44,38 24,32" fill="${ribbonLeft}" />
        <polygon points="68,4 52,4 56,38 76,32" fill="${ribbonRight}" />
        ${crownMarkup}
        <circle cx="50" cy="58" r="32" fill="${rimFill}" stroke="#0b122c" stroke-width="3" />
        <circle cx="50" cy="58" r="25" fill="${mainFill}" stroke="rgba(255,255,255,0.45)" stroke-width="2" />
        <polygon points="50,36 55,48 68,49 58,57 61,70 50,63 39,70 42,57 32,49 45,48"
          fill="${earned ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.2)'}" />
        <text x="50" y="64" text-anchor="middle" fill="#091026" font-size="16" font-weight="900" font-family="Segoe UI, sans-serif">${badgeText}</text>
      </svg>
    `;
  }

  /* =========================================================================
   * 5. WAVE & EQUATION GENERATORS
   * ========================================================================= */
  function buildStageWaves(stage) {
    if (stage.tier === 'standard') {
      // 12 alien ships covering ×1 to ×12 for that table in two waves of 6
      const t = stage.tables[0];
      const wave1Mults = shuffle([1, 2, 3, 4, 5, 10]);
      const wave2Mults = shuffle([6, 7, 8, 9, 11, 12]);
      return [
        wave1Mults.map((m) => ({ a: t, b: m, answer: t * m })),
        wave2Mults.map((m) => ({ a: t, b: m, answer: t * m }))
      ];
    }

    if (stage.tier === 'master') {
      // 16 alien ships (2 waves of 8, guaranteeing 4 facts per table)
      // 4 tables * 4 facts = 16 facts; split 2 per table in Wave 1 and 2 per table in Wave 2
      const w1 = [];
      const w2 = [];
      stage.tables.forEach((t) => {
        const multPool = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]).slice(0, 4);
        w1.push({ a: t, b: multPool[0], answer: t * multPool[0] });
        w1.push({ a: t, b: multPool[1], answer: t * multPool[1] });
        w2.push({ a: t, b: multPool[2], answer: t * multPool[2] });
        w2.push({ a: t, b: multPool[3], answer: t * multPool[3] });
      });
      return [shuffle(w1), shuffle(w2)];
    }

    // Grand Master: tables 1 to 12, minimum 3 facts per table across 3 waves (36 ships = 3 waves of 12)
    const waves = [[], [], []];
    stage.tables.forEach((t) => {
      const multPool = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]).slice(0, 3);
      for (let w = 0; w < 3; w++) {
        waves[w].push({ a: t, b: multPool[w], answer: t * multPool[w] });
      }
    });
    return waves.map((w) => shuffle(w));
  }

  function buildBossFactQueue(stage, count) {
    const pool = [];
    const preferredMults = [3, 4, 5, 6, 7, 8, 9, 11, 12, 2, 10];
    while (pool.length < count + 12) {
      const batch = [];
      stage.tables.forEach((t) => {
        preferredMults.forEach((m) => {
          batch.push({ a: t, b: m, answer: t * m });
        });
      });
      pool.push(...shuffle(batch));
    }
    return pool;
  }

  function generateAnswerChoices(a, b, answer) {
    const candidates = new Set();
    const plausible = [
      a * (b - 1),
      a * (b + 1),
      a * (b - 2),
      a * (b + 2),
      (a - 1) * b,
      (a + 1) * b,
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      answer + a,
      answer + b
    ];
    shuffle(plausible).forEach((val) => {
      if (val > 0 && val <= 160 && val !== answer) {
        candidates.add(val);
      }
    });
    let fallback = 1;
    while (candidates.size < 5) {
      const v = Math.max(1, answer + fallback);
      if (v !== answer) candidates.add(v);
      fallback = fallback > 0 ? -fallback : -fallback + 1;
    }
    const distractors = Array.from(candidates).slice(0, 5);
    return shuffle([answer, ...distractors]);
  }

  /* =========================================================================
   * 6. DOM REFERENCES
   * ========================================================================= */
  const el = {
    menuScreen: document.getElementById('menuScreen'),
    gameScreen: document.getElementById('gameScreen'),
    btnOpenTrophies: document.getElementById('btnOpenTrophies'),
    trophyCountBadge: document.getElementById('trophyCountBadge'),
    btnOpenDownload: document.getElementById('btnOpenDownload'),
    btnMute: document.getElementById('btnMute'),

    btnStartSelected: document.getElementById('btnStartSelected'),
    selectedLevelLabel: document.getElementById('selectedLevelLabel'),
    btnQuickDefault: document.getElementById('btnQuickDefault'),
    standardLevelsGrid: document.getElementById('standardLevelsGrid'),
    masterLevelsGrid: document.getElementById('masterLevelsGrid'),
    grandLevelContainer: document.getElementById('grandLevelContainer'),
    masterUnlockHint: document.getElementById('masterUnlockHint'),
    grandUnlockHint: document.getElementById('grandUnlockHint'),

    hudLevelName: document.getElementById('hudLevelName'),
    hudWave: document.getElementById('hudWave'),
    hudScore: document.getElementById('hudScore'),
    hudStreak: document.getElementById('hudStreak'),
    hudRepairPips: document.getElementById('hudRepairPips'),
    hudHealth: document.getElementById('hudHealth'),
    hudBestTime: document.getElementById('hudBestTime'),
    hudTimer: document.getElementById('hudTimer'),
    btnPause: document.getElementById('btnPause'),
    btnMenuFromGame: document.getElementById('btnMenuFromGame'),

    canvas: document.getElementById('gameCanvas'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    pauseTimeReadout: document.getElementById('pauseTimeReadout'),
    btnResume: document.getElementById('btnResume'),
    btnRestartPaused: document.getElementById('btnRestartPaused'),
    btnQuitPaused: document.getElementById('btnQuitPaused'),

    activeEquationText: document.getElementById('activeEquationText'),
    answerInput: document.getElementById('answerInput'),
    btnClearInput: document.getElementById('btnClearInput'),
    btnFireTyped: document.getElementById('btnFireTyped'),
    answerButtonsGrid: document.getElementById('answerButtonsGrid'),

    levelCompleteModal: document.getElementById('levelCompleteModal'),
    newRecordBanner: document.getElementById('newRecordBanner'),
    completeSubtitle: document.getElementById('completeSubtitle'),
    earnedMedalGraphic: document.getElementById('earnedMedalGraphic'),
    earnedMedalName: document.getElementById('earnedMedalName'),
    completeSpeed: document.getElementById('completeSpeed'),
    prevBestLine: document.getElementById('prevBestLine'),
    completeBestSpeed: document.getElementById('completeBestSpeed'),
    completeScore: document.getElementById('completeScore'),
    completeDateTime: document.getElementById('completeDateTime'),
    unlockAnnouncement: document.getElementById('unlockAnnouncement'),
    completeMissedList: document.getElementById('completeMissedList'),
    btnNextLevel: document.getElementById('btnNextLevel'),
    btnReplayComplete: document.getElementById('btnReplayComplete'),
    btnCompleteTrophies: document.getElementById('btnCompleteTrophies'),
    btnCompleteMenu: document.getElementById('btnCompleteMenu'),

    gameOverModal: document.getElementById('gameOverModal'),
    goLevelName: document.getElementById('goLevelName'),
    goScore: document.getElementById('goScore'),
    goTime: document.getElementById('goTime'),
    gameOverMissedList: document.getElementById('gameOverMissedList'),
    btnRetryGameOver: document.getElementById('btnRetryGameOver'),
    btnGameOverMenu: document.getElementById('btnGameOverMenu'),

    trophyModal: document.getElementById('trophyModal'),
    trophyGrid: document.getElementById('trophyGrid'),
    btnCloseTrophies: document.getElementById('btnCloseTrophies'),
    btnCloseTrophiesBottom: document.getElementById('btnCloseTrophiesBottom'),
    btnClearTrophiesPrompt: document.getElementById('btnClearTrophiesPrompt'),
    clearConfirmBox: document.getElementById('clearConfirmBox'),
    btnConfirmClearYes: document.getElementById('btnConfirmClearYes'),
    btnConfirmClearNo: document.getElementById('btnConfirmClearNo'),

    historyModal: document.getElementById('historyModal'),
    historyModalTitle: document.getElementById('historyModalTitle'),
    historyModalSubtitle: document.getElementById('historyModalSubtitle'),
    historyTrendSummary: document.getElementById('historyTrendSummary'),
    historyTableContainer: document.getElementById('historyTableContainer'),
    btnCloseHistory: document.getElementById('btnCloseHistory'),
    btnCloseHistoryBottom: document.getElementById('btnCloseHistoryBottom'),
    btnReplayFromHistory: document.getElementById('btnReplayFromHistory'),

    downloadModal: document.getElementById('downloadModal'),
    btnCloseDownload: document.getElementById('btnCloseDownload'),
    btnDownloadZip: document.getElementById('btnDownloadZip'),
    btnDownloadStandalone: document.getElementById('btnDownloadStandalone')
  };

  const ctx = el.canvas.getContext('2d');
  const CANVAS_W = el.canvas.width;   // 920
  const CANVAS_H = el.canvas.height;  // 470
  const DEFENSE_Y = 394;
  const PLAYER_X = CANVAS_W / 2;
  const PLAYER_Y = 432;

  /* =========================================================================
   * 7. GAME RUNTIME STATE
   * ========================================================================= */
  const MAX_HP = 5;

  let selectedStageId = 'L1'; // Defaults to Level 1 if no choice is taken
  let historyInspectStageId = null;

  const stars = Array.from({ length: 85 }, () => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    r: Math.random() * 1.7 + 0.5,
    speed: Math.random() * 18 + 6,
    phase: Math.random() * Math.PI * 2
  }));

  const game = {
    state: 'menu', // 'menu' | 'playing' | 'paused' | 'ended'
    stage: null,
    wavesData: [],
    waveIndex: 0,
    inBossPhase: false,
    transitionTimer: 0,
    bannerText: '',
    bannerSubtext: '',
    bannerColor: '#38e8ff',

    hp: MAX_HP,
    score: 0,
    streak: 0,
    multiplier: 1,
    elapsedMs: 0,

    aliens: [],
    marchDir: 1,
    marchTickAccum: 0,
    marchToggle: false,

    boss: null,
    bossFactQueue: [],

    lockedTarget: null,
    currentChoices: [],

    lasers: [],
    particles: [],
    popups: [],
    missedFacts: [],

    screenShake: 0,
    shieldFlash: 0,
    turretAngle: -Math.PI / 2
  };

  /* =========================================================================
   * 8. MENU & TROPHY ROOM RENDERING
   * ========================================================================= */
  function updateMuteButton() {
    el.btnMute.textContent = sfx.muted ? '🔇 Muted' : '🔊 Sound ON';
    el.btnMute.setAttribute('aria-pressed', String(sfx.muted));
  }

  function updateTrophyBadge() {
    const count = Object.keys(saveData.medals).length;
    el.trophyCountBadge.textContent = `${count}/${STAGES.length}`;
  }

  function selectStage(stageId) {
    const stage = STAGE_MAP[stageId];
    if (!stage || !isStageUnlocked(stage)) return;
    selectedStageId = stage.id;
    el.selectedLevelLabel.textContent = stage.title;
    renderLevelSelect();
  }

  function createLevelCard(stage) {
    const unlocked = isStageUnlocked(stage);
    const medal = saveData.medals[stage.id];
    const isSelected = selectedStageId === stage.id;

    const card = document.createElement('div');
    card.className = `level-card${isSelected ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
    card.setAttribute('role', 'option');
    card.setAttribute('aria-selected', String(isSelected));
    card.tabIndex = unlocked ? 0 : -1;

    const bossBadge = stage.boss
      ? `<span class="boss-pill">${stage.tier === 'grand' ? '👑 EMPEROR' : '👾 BOSS'}</span>`
      : '';

    const waveDesc =
      stage.tier === 'standard'
        ? `12 ships (2 waves of 6) • ×1 to ×12`
        : stage.tier === 'master'
          ? `16 ships (2 waves of 8 on 3 rows)`
          : `36 ships (3 waves of 12) • All Tables`;

    const recordMarkup = medal
      ? `<div class="level-record-row">
           <span>🏅 Best: ${formatTimePrecise(medal.bestTimeMs)}</span>
           <span>${medal.score.toLocaleString()} pts</span>
         </div>`
      : `<div class="level-record-row" style="color: var(--text-muted)">
           <span>${unlocked ? '☆ No medal yet' : '🔒 Locked'}</span>
         </div>`;

    const actionButtons = unlocked
      ? `<div class="level-card-actions">
           <button type="button" class="mini-play-btn" data-launch="${stage.id}">
             ${medal ? '↺ Replay' : '▶ Play'}
           </button>
           ${
             medal
               ? `<button type="button" class="mini-play-btn" style="border-color:var(--gold);color:var(--gold);background:rgba(255,209,71,0.12)" data-history="${stage.id}">📊 History</button>`
               : ''
           }
         </div>`
      : '';

    card.innerHTML = `
      <div class="level-card-top">
        <span class="level-num">${unlocked ? stage.shortLabel : `🔒 ${stage.shortLabel}`}</span>
        ${bossBadge}
      </div>
      <div class="level-table-focus">${
        stage.tier === 'standard'
          ? `×${stage.tables[0]} Times Table`
          : stage.tier === 'master'
            ? `Tables ${stage.tables[0]} to ${stage.tables[3]}`
            : 'All Tables 1 to 12'
      }</div>
      <div class="level-desc">${stage.subtitle} — ${waveDesc}</div>
      ${recordMarkup}
      ${actionButtons}
    `;

    if (unlocked) {
      card.addEventListener('click', (e) => {
        const launchBtn = e.target.closest('[data-launch]');
        const histBtn = e.target.closest('[data-history]');
        if (launchBtn) {
          e.stopPropagation();
          selectStage(stage.id);
          startMission(stage.id);
          return;
        }
        if (histBtn) {
          e.stopPropagation();
          openHistoryModal(stage.id);
          return;
        }
        selectStage(stage.id);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectStage(stage.id);
        }
      });
    }

    return card;
  }

  function renderLevelSelect() {
    if (!isStageUnlocked(STAGE_MAP[selectedStageId])) {
      selectedStageId = 'L1';
    }
    el.selectedLevelLabel.textContent = STAGE_MAP[selectedStageId].title;

    el.standardLevelsGrid.innerHTML = '';
    el.masterLevelsGrid.innerHTML = '';
    el.grandLevelContainer.innerHTML = '';

    STAGES.forEach((stage) => {
      const card = createLevelCard(stage);
      if (stage.tier === 'standard') el.standardLevelsGrid.appendChild(card);
      else if (stage.tier === 'master') el.masterLevelsGrid.appendChild(card);
      else el.grandLevelContainer.appendChild(card);
    });

    const mastersOpen = areAllStandardCompleted();
    el.masterUnlockHint.textContent = mastersOpen
      ? '✅ Unlocked! Choose any Master Level below!'
      : '🔒 Complete all Levels 1–12 to unlock Master Levels!';
    el.masterUnlockHint.classList.toggle('unlocked', mastersOpen);

    const grandOpen = areAllMastersCompleted();
    el.grandUnlockHint.textContent = grandOpen
      ? '✅ Unlocked! The Galactic Emperor awaits!'
      : '🔒 Complete all 3 Master Levels to challenge the Emperor!';
    el.grandUnlockHint.classList.toggle('unlocked', grandOpen);

    updateTrophyBadge();
  }

  function renderTrophyRoom() {
    el.trophyGrid.innerHTML = '';
    el.clearConfirmBox.classList.add('hidden');

    STAGES.forEach((stage) => {
      const medal = saveData.medals[stage.id];
      const unlocked = isStageUnlocked(stage);
      const card = document.createElement('div');
      card.className = `trophy-card ${medal ? 'earned' : 'unearned'}`;

      card.innerHTML = `
        <div class="trophy-card-head">
          <div class="trophy-mini-svg">${renderMedalSVG(stage, Boolean(medal), 48)}</div>
          <div>
            <div style="font-weight:800;font-size:0.92rem;color:${medal ? 'var(--gold)' : 'var(--text-muted)'}">${stage.medalName}</div>
            <div style="font-size:0.76rem;color:var(--text-muted)">${stage.title}</div>
          </div>
        </div>
        ${
          medal
            ? `<div class="trophy-meta">
                 <div>⏱ Fastest: <strong>${formatTimePrecise(medal.bestTimeMs)}</strong></div>
                 <div>⭐ Score: <strong>${medal.score.toLocaleString()}</strong></div>
                 <div>📅 Earned: <strong>${formatDateTime(medal.completedAt)}</strong></div>
               </div>
               <div class="trophy-card-btns">
                 <button type="button" class="trophy-sm-btn" data-hist="${stage.id}">
                   📊 History (${medal.history ? medal.history.length : 1})
                 </button>
                 <button type="button" class="trophy-sm-btn" data-replay="${stage.id}">
                   ↺ Replay
                 </button>
               </div>`
            : `<div class="trophy-meta">
                 <div>${unlocked ? 'Not earned yet — complete this mission!' : '🔒 Complete prerequisite levels to unlock.'}</div>
               </div>
               ${
                 unlocked
                   ? `<div class="trophy-card-btns">
                        <button type="button" class="trophy-sm-btn" data-replay="${stage.id}">▶ Play Mission</button>
                      </div>`
                   : ''
               }`
        }
      `;

      card.addEventListener('click', (e) => {
        const histBtn = e.target.closest('[data-hist]');
        const replayBtn = e.target.closest('[data-replay]');
        if (histBtn) {
          openHistoryModal(histBtn.dataset.hist);
        } else if (replayBtn) {
          const id = replayBtn.dataset.replay;
          closeTrophyRoom();
          selectStage(id);
          startMission(id);
        }
      });

      el.trophyGrid.appendChild(card);
    });
  }

  function openTrophyRoom() {
    if (game.state === 'playing') {
      pauseGame();
    }
    renderTrophyRoom();
    el.trophyModal.classList.remove('hidden');
  }

  function closeTrophyRoom() {
    el.trophyModal.classList.add('hidden');
  }

  function openHistoryModal(stageId) {
    const stage = STAGE_MAP[stageId];
    const medal = saveData.medals[stageId];
    if (!stage || !medal) return;
    historyInspectStageId = stageId;

    el.historyModalTitle.textContent = `⏱ Speed History — ${stage.medalName}`;
    el.historyModalSubtitle.textContent = `${stage.title} • Personal Best: ${formatTimePrecise(medal.bestTimeMs)}`;

    const history = Array.isArray(medal.history) && medal.history.length > 0
      ? medal.history
      : [{ attempt: 1, timeMs: medal.bestTimeMs, score: medal.score, completedAt: medal.completedAt }];

    const firstTime = history[0].timeMs;
    const latestTime = history[history.length - 1].timeMs;
    const bestTime = medal.bestTimeMs;
    const maxTime = Math.max(...history.map((h) => h.timeMs), 1);

    if (history.length === 1) {
      el.historyTrendSummary.innerHTML = `
        <strong>1 Completed Run!</strong> Baseline speed: <strong>${formatTimePrecise(firstTime)}</strong>.
        Replay this mission to see how much faster you can get!
      `;
    } else {
      const savedFromFirst = firstTime - bestTime;
      const latestDelta = firstTime - latestTime;
      el.historyTrendSummary.innerHTML =
        savedFromFirst > 0
          ? `🚀 <strong>Speed Improving!</strong> You shaved <strong>${(savedFromFirst / 1000).toFixed(2)}s</strong> off your first run (${formatTimePrecise(firstTime)} → <strong>${formatTimePrecise(bestTime)}</strong> best${latestDelta > 0 ? `, latest run ${(latestDelta / 1000).toFixed(2)}s faster than Attempt #1` : ''})!`
          : `⏱ <strong>${history.length} Runs Logged.</strong> First run (${formatTimePrecise(firstTime)}) is still your fastest—replay to beat it!`;
    }

    const rowsHtml = history
      .map((entry, idx) => {
        const prev = idx > 0 ? history[idx - 1].timeMs : null;
        let deltaText = 'Baseline';
        let deltaClass = '';
        if (prev !== null) {
          const diff = entry.timeMs - prev;
          if (diff < 0) {
            deltaText = `▼ ${(Math.abs(diff) / 1000).toFixed(2)}s faster`;
            deltaClass = 'delta-faster';
          } else if (diff > 0) {
            deltaText = `▲ +${(diff / 1000).toFixed(2)}s`;
            deltaClass = 'delta-slower';
          } else {
            deltaText = 'Exact tie';
          }
        }
        const isBest = entry.timeMs === bestTime;
        const barPct = Math.max(12, Math.round((entry.timeMs / maxTime) * 100));
        return `
          <tr>
            <td>#${idx + 1} ${isBest ? '🏆' : ''}</td>
            <td>
              <div><strong>${formatTimePrecise(entry.timeMs)}</strong></div>
              <div style="margin-top:3px;height:5px;width:${barPct}%;background:${isBest ? 'var(--gold)' : 'var(--cyan)'};border-radius:3px"></div>
            </td>
            <td class="${deltaClass}">${deltaText}</td>
            <td>${(entry.score || 0).toLocaleString()}</td>
            <td>${formatDateTime(entry.completedAt)}</td>
          </tr>
        `;
      })
      .join('');

    el.historyTableContainer.innerHTML = `
      <table class="history-table">
        <thead>
          <tr>
            <th>Run</th>
            <th>Completion Speed</th>
            <th>vs Previous</th>
            <th>Score</th>
            <th>Date &amp; Time</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    el.historyModal.classList.remove('hidden');
  }

  function closeHistoryModal() {
    el.historyModal.classList.add('hidden');
  }

  /* =========================================================================
   * 9. MISSION START, WAVE SPAWNING & TARGET LOCKING
   * ========================================================================= */
  function hideAllModals() {
    el.levelCompleteModal.classList.add('hidden');
    el.gameOverModal.classList.add('hidden');
    el.trophyModal.classList.add('hidden');
    el.historyModal.classList.add('hidden');
    el.downloadModal.classList.add('hidden');
    el.pauseOverlay.classList.add('hidden');
  }

  function showMenuScreen() {
    hideAllModals();
    game.state = 'menu';
    el.gameScreen.classList.remove('active');
    el.menuScreen.classList.add('active');
    renderLevelSelect();
  }

  function startMission(stageId) {
    const stage = STAGE_MAP[stageId || selectedStageId || 'L1'];
    if (!stage || !isStageUnlocked(stage)) return;

    sfx.ensureContext();
    hideAllModals();

    el.menuScreen.classList.remove('active');
    el.gameScreen.classList.add('active');

    game.stage = stage;
    game.wavesData = buildStageWaves(stage);
    game.waveIndex = 0;
    game.inBossPhase = false;
    game.hp = MAX_HP;
    game.score = 0;
    game.streak = 0;
    game.multiplier = 1;
    game.elapsedMs = 0;
    game.aliens = [];
    game.boss = null;
    game.bossFactQueue = stage.boss ? buildBossFactQueue(stage, stage.boss.hp * 3) : [];
    game.lockedTarget = null;
    game.currentChoices = [];
    game.lasers = [];
    game.particles = [];
    game.popups = [];
    game.missedFacts = [];
    game.screenShake = 0;
    game.shieldFlash = 0;
    game.turretAngle = -Math.PI / 2;
    game.state = 'playing';

    el.answerInput.value = '';
    updateHUD();
    spawnWave(0);
  }

  function spawnWave(waveIdx) {
    const stage = game.stage;
    const facts = game.wavesData[waveIdx];
    game.waveIndex = waveIdx;
    game.inBossPhase = false;
    game.aliens = [];
    game.marchDir = 1;
    game.marchTickAccum = 0;

    // Determine formation rows & columns:
    // - Standard (6 ships): 2 rows of [3, 3]
    // - Master (8 ships): MUST be displayed on 3 rows -> [3, 3, 2]
    // - Grand Master (12 ships): 3 rows of [4, 4, 4]
    let rowCounts;
    if (facts.length === 6) {
      rowCounts = [3, 3];
    } else if (facts.length === 8) {
      rowCounts = [3, 3, 2];
    } else {
      rowCounts = [4, 4, 4];
    }

    const spacingX = facts.length >= 12 ? 154 : 172;
    const spacingY = 66;
    const startY = 74;

    let factCursor = 0;
    rowCounts.forEach((cols, rIdx) => {
      const rowWidth = (cols - 1) * spacingX;
      const startX = (CANVAS_W - rowWidth) / 2 - 55; // Slight left offset so first march sweeps right nicely
      for (let c = 0; c < cols; c++) {
        const f = facts[factCursor++];
        if (!f) continue;
        game.aliens.push({
          id: `w${waveIdx}_r${rIdx}_c${c}`,
          isBoss: false,
          row: rIdx,
          col: c,
          x: startX + c * spacingX,
          y: startY + rIdx * spacingY,
          w: 96,
          h: 48,
          a: f.a,
          b: f.b,
          answer: f.answer,
          hue: (stage.medalHue + rIdx * 38 + c * 15) % 360
        });
      }
    });

    game.bannerText = `WAVE ${waveIdx + 1} OF ${stage.waveCount}`;
    game.bannerSubtext = stage.title;
    game.bannerColor = '#38e8ff';
    game.transitionTimer = 1.35;

    game.lockedTarget = null;
    recomputeLockedTarget(true);
    updateHUD();
  }

  function spawnBoss() {
    const stage = game.stage;
    const bDef = stage.boss;
    if (!bDef) return;

    game.inBossPhase = true;
    game.aliens = [];
    const firstFact = game.bossFactQueue.shift() || {
      a: stage.tables[0],
      b: 7,
      answer: stage.tables[0] * 7
    };

    game.boss = {
      id: `boss_${stage.id}`,
      isBoss: true,
      name: bDef.name,
      variant: bDef.variant,
      color: bDef.color,
      accent: bDef.accent,
      hp: bDef.hp,
      maxHp: bDef.hp,
      x: CANVAS_W / 2,
      y: 108,
      w: stage.tier === 'grand' ? 230 : 200,
      h: stage.tier === 'grand' ? 104 : 92,
      vx: stage.tier === 'grand' ? 112 : stage.tier === 'master' ? 98 : 84,
      vy: stage.tier === 'grand' ? 10.5 : stage.tier === 'master' ? 9.5 : 8.2,
      hitFlash: 0,
      a: firstFact.a,
      b: firstFact.b,
      answer: firstFact.answer
    };

    game.bannerText = stage.tier === 'grand' ? '👑 EMPEROR BOSS APPROACHING!' : '⚠ WARNING: BOSS APPROACHING!';
    game.bannerSubtext = bDef.name;
    game.bannerColor = bDef.color;
    game.transitionTimer = 2.0;

    sfx.bossWarning();
    recomputeLockedTarget(true);
    updateHUD();
  }

  function recomputeLockedTarget(forceNewChoices = false) {
    const prevTarget = game.lockedTarget;

    if (game.inBossPhase && game.boss && game.boss.hp > 0) {
      game.lockedTarget = game.boss;
      if (forceNewChoices || prevTarget !== game.boss) {
        refreshTargetControls();
      }
      return;
    }

    if (game.aliens.length === 0) {
      game.lockedTarget = null;
      refreshTargetControls();
      return;
    }

    // 1. Find the lowest ships (largest y coordinate = closest vertically to bottom)
    let maxY = -Infinity;
    for (const alien of game.aliens) {
      if (alien.y > maxY) maxY = alien.y;
    }
    const lowestRowShips = game.aliens.filter((a) => Math.abs(a.y - maxY) <= 4);

    // Keep current target locked if it is still alive and tied for the lowest row
    // so horizontal Space-Invaders marching never swaps the equation mid-thought!
    if (prevTarget && lowestRowShips.includes(prevTarget)) {
      if (forceNewChoices) refreshTargetControls();
      return;
    }

    // 2. Among lowest ships, pick the one closest to the player ship at (PLAYER_X, PLAYER_Y)
    lowestRowShips.sort((s1, s2) => {
      const d1 = Math.hypot(s1.x - PLAYER_X, s1.y - PLAYER_Y);
      const d2 = Math.hypot(s2.x - PLAYER_X, s2.y - PLAYER_Y);
      if (Math.abs(d1 - d2) > 1) return d1 - d2;
      return s1.x - s2.x;
    });

    game.lockedTarget = lowestRowShips[0];
    refreshTargetControls();
  }

  function refreshTargetControls() {
    el.answerButtonsGrid.innerHTML = '';

    if (game.state === 'paused') {
      el.activeEquationText.textContent = 'PAUSED';
      return;
    }

    const target = game.lockedTarget;
    if (!target) {
      el.activeEquationText.textContent = 'STAND BY…';
      return;
    }

    el.activeEquationText.textContent = `${target.a} × ${target.b} = ?`;
    game.currentChoices = generateAnswerChoices(target.a, target.b, target.answer);

    game.currentChoices.forEach((choiceVal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ans-btn';
      btn.textContent = String(choiceVal);
      btn.addEventListener('click', () => {
        submitAnswer(choiceVal, btn);
      });
      el.answerButtonsGrid.appendChild(btn);
    });
  }

  function renderButtonsFromExistingChoices() {
    el.answerButtonsGrid.innerHTML = '';
    const target = game.lockedTarget;
    if (!target) {
      el.activeEquationText.textContent = 'STAND BY…';
      return;
    }
    el.activeEquationText.textContent = `${target.a} × ${target.b} = ?`;
    game.currentChoices.forEach((choiceVal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ans-btn';
      btn.textContent = String(choiceVal);
      btn.addEventListener('click', () => {
        submitAnswer(choiceVal, btn);
      });
      el.answerButtonsGrid.appendChild(btn);
    });
  }

  /* =========================================================================
   * 10. ANSWERING, COMBO STREAK, SHIELD REPAIR & DAMAGE LOGIC
   * ========================================================================= */
  function computeMultiplier(streak) {
    if (streak >= 6) return 4;
    if (streak >= 4) return 3;
    if (streak >= 2) return 2;
    return 1;
  }

  function recordMissedFact(a, b, answer, detail) {
    game.missedFacts.push({ a, b, answer, detail });
  }

  function spawnExplosion(x, y, color, count = 22) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 170 + 35;
      game.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85,
        r: Math.random() * 3.8 + 1.8,
        color
      });
    }
  }

  function spawnPopup(x, y, text, color = '#ffd147') {
    game.popups.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
  }

  function applyPlayerDamage(reasonText) {
    game.hp = Math.max(0, game.hp - 1);
    game.streak = 0;
    game.multiplier = 1;
    game.screenShake = 0.32;
    game.shieldFlash = 0.45;
    spawnPopup(PLAYER_X, PLAYER_Y - 36, `-1 HP (${reasonText})`, '#ff5470');
    updateHUD();

    if (game.hp <= 0) {
      triggerGameOver();
    }
  }

  function submitAnswer(numericValue, clickedButton = null) {
    if (game.state !== 'playing') return;
    const target = game.lockedTarget;
    if (!target) return;
    if (!Number.isFinite(numericValue)) return;

    sfx.ensureContext();
    el.answerInput.value = '';

    // Aim player turret directly at the locked target
    game.turretAngle = Math.atan2(target.y - PLAYER_Y, target.x - PLAYER_X);

    if (numericValue === target.answer) {
      // CORRECT ANSWER!
      sfx.laser();
      game.lasers.push({
        x1: PLAYER_X,
        y1: PLAYER_Y - 14,
        x2: target.x,
        y2: target.y,
        color: '#38e8ff',
        life: 0.18,
        maxLife: 0.18
      });

      game.streak += 1;
      const prevMult = game.multiplier;
      game.multiplier = computeMultiplier(game.streak);
      if (game.multiplier > prevMult) {
        sfx.streakUp(game.multiplier);
      }

      const basePts = target.isBoss
        ? 200
        : game.stage.tier === 'standard'
          ? 100
          : 150;
      const gained = basePts * game.multiplier;
      game.score += gained;

      // Check 8-hit streak Shield Repair
      if (game.streak > 0 && game.streak % 8 === 0) {
        sfx.shieldRepair();
        if (game.hp < MAX_HP) {
          game.hp += 1;
          spawnPopup(PLAYER_X, PLAYER_Y - 46, '🛡 8-STREAK! +1 SHIELD REPAIRED!', '#3dff9e');
        } else {
          const bonus = 250 * game.multiplier;
          game.score += bonus;
          spawnPopup(PLAYER_X, PLAYER_Y - 46, `⚡ 8-STREAK! MAX SHIELDS +${bonus}!`, '#ffd147');
        }
      }

      if (target.isBoss) {
        // Damage Boss
        target.hp -= 1;
        target.hitFlash = 0.22;
        target.y = Math.max(92, target.y - 16); // Knockback upward slightly
        spawnExplosion(target.x + (Math.random() - 0.5) * 60, target.y + 10, target.accent, 18);
        spawnPopup(target.x, target.y - 36, `+${gained}${game.multiplier > 1 ? ` (×${game.multiplier})` : ''}`, '#38e8ff');

        if (target.hp <= 0) {
          // Boss Defeated!
          const clearBonus = (game.stage.tier === 'grand' ? 1000 : 500) * game.multiplier;
          game.score += clearBonus;
          sfx.bossDefeated();
          spawnExplosion(target.x, target.y, '#ffd147', 55);
          spawnExplosion(target.x - 50, target.y + 10, target.color, 35);
          spawnExplosion(target.x + 50, target.y + 10, target.accent, 35);
          game.boss = null;
          game.lockedTarget = null;
          updateHUD();
          completeMission();
          return;
        } else {
          sfx.bossHit();
          const nextFact = game.bossFactQueue.shift() || {
            a: game.stage.tables[Math.floor(Math.random() * game.stage.tables.length)],
            b: Math.floor(Math.random() * 11) + 2
          };
          nextFact.answer = nextFact.a * nextFact.b;
          target.a = nextFact.a;
          target.b = nextFact.b;
          target.answer = nextFact.answer;
          recomputeLockedTarget(true);
        }
      } else {
        // Destroy Alien Ship
        sfx.explosion();
        spawnExplosion(target.x, target.y, `hsl(${target.hue}, 90%, 62%)`, 24);
        spawnPopup(target.x, target.y - 16, `+${gained}${game.multiplier > 1 ? ` (×${game.multiplier})` : ''}`, '#ffd147');
        game.aliens = game.aliens.filter((a) => a !== target);
        game.lockedTarget = null;
        checkWaveProgress();
      }

      updateHUD();
    } else {
      // WRONG ANSWER -> Lose 1 HP!
      sfx.wrong();
      game.lasers.push({
        x1: PLAYER_X,
        y1: PLAYER_Y - 14,
        x2: target.x + (Math.random() > 0.5 ? 36 : -36),
        y2: target.y + 16,
        color: '#ff5470',
        life: 0.18,
        maxLife: 0.18
      });

      if (clickedButton) {
        clickedButton.classList.add('wrong-flash');
        setTimeout(() => clickedButton.classList.remove('wrong-flash'), 320);
      }

      recordMissedFact(target.a, target.b, target.answer, `Answered ${numericValue}`);
      applyPlayerDamage(`Wrong: ${numericValue}`);
    }
  }

  function checkWaveProgress() {
    if (game.aliens.length > 0) {
      recomputeLockedTarget(true);
      return;
    }

    // Current wave cleared!
    if (game.waveIndex + 1 < game.stage.waveCount) {
      spawnWave(game.waveIndex + 1);
    } else if (game.stage.boss && !game.inBossPhase) {
      spawnBoss();
    } else {
      completeMission();
    }
  }

  /* =========================================================================
   * 11. PAUSE / RESUME, LEVEL COMPLETE & GAME OVER FLOWS
   * ========================================================================= */
  function pauseGame() {
    if (game.state !== 'playing') return;
    game.state = 'paused';
    el.pauseTimeReadout.textContent = formatTimeLive(game.elapsedMs);
    el.pauseOverlay.classList.remove('hidden');
    el.activeEquationText.textContent = 'PAUSED';
    el.answerButtonsGrid.innerHTML = '';
  }

  function resumeGame() {
    if (game.state !== 'paused') return;
    game.state = 'playing';
    el.pauseOverlay.classList.add('hidden');
    renderButtonsFromExistingChoices();
  }

  function renderMissedFactsInto(container, emptyMsg) {
    container.innerHTML = '';
    if (game.missedFacts.length === 0) {
      container.innerHTML = `<div class="flawless-badge">${emptyMsg}</div>`;
      return;
    }

    // Group identical equations so review is clean & memorable
    const grouped = new Map();
    game.missedFacts.forEach((m) => {
      const key = `${m.a}x${m.b}`;
      if (!grouped.has(key)) {
        grouped.set(key, { a: m.a, b: m.b, answer: m.answer, notes: [m.detail] });
      } else {
        grouped.get(key).notes.push(m.detail);
      }
    });

    grouped.forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'missed-chip';
      chip.innerHTML = `
        <strong>${item.a} × ${item.b} = ${item.answer}</strong>
        <span class="miss-note">${item.notes.join(' • ')}</span>
      `;
      container.appendChild(chip);
    });
  }

  function completeMission() {
    game.state = 'ended';
    const stage = game.stage;
    const completedAt = new Date().toISOString();
    const runTimeMs = Math.max(100, Math.round(game.elapsedMs));
    const runScore = game.score;

    const hadMastersBefore = areAllStandardCompleted();
    const hadGrandBefore = areAllMastersCompleted();

    const existing = saveData.medals[stage.id];
    const isFirstClear = !existing;
    const prevBestMs = existing ? existing.bestTimeMs : null;
    const isNewRecord = Boolean(existing && runTimeMs < existing.bestTimeMs);

    const history = existing && Array.isArray(existing.history) ? existing.history.slice() : [];
    history.push({
      attempt: history.length + 1,
      timeMs: runTimeMs,
      score: runScore,
      completedAt,
      missedCount: game.missedFacts.length
    });

    if (isFirstClear || isNewRecord) {
      saveData.medals[stage.id] = {
        stageId: stage.id,
        bestTimeMs: runTimeMs,
        score: runScore,
        completedAt,
        history
      };
    } else {
      existing.history = history;
      if (runScore > existing.score) {
        existing.score = runScore;
      }
    }

    persistSave();
    updateTrophyBadge();

    // Sound fanfare
    if (isNewRecord) {
      sfx.newRecordFanfare();
      const savedSec = ((prevBestMs - runTimeMs) / 1000).toFixed(2);
      el.newRecordBanner.textContent = `🎉 NEW SPEED RECORD! MEDAL UPGRADED! (${savedSec}s faster!) 🎉`;
      el.newRecordBanner.classList.remove('hidden');
    } else {
      sfx.levelFanfare();
      el.newRecordBanner.classList.add('hidden');
    }

    const mastersJustUnlocked = !hadMastersBefore && areAllStandardCompleted();
    const grandJustUnlocked = !hadGrandBefore && areAllMastersCompleted();

    if (grandJustUnlocked) {
      el.unlockAnnouncement.textContent = '👑 GRAND MASTER LEVEL UNLOCKED! Challenge Emperor Multiplicon XII!';
      el.unlockAnnouncement.classList.remove('hidden');
    } else if (mastersJustUnlocked) {
      el.unlockAnnouncement.textContent = '🔥 ALL 12 LEVELS COMPLETE — MASTER LEVELS 1, 2 & 3 UNLOCKED!';
      el.unlockAnnouncement.classList.remove('hidden');
    } else {
      el.unlockAnnouncement.classList.add('hidden');
    }

    el.completeSubtitle.textContent = `${stage.title} — ${stage.subtitle}`;
    el.earnedMedalGraphic.innerHTML = renderMedalSVG(stage, true, 92);
    el.earnedMedalName.textContent = stage.medalName;
    el.completeSpeed.textContent = formatTimePrecise(runTimeMs);
    el.completeBestSpeed.textContent = formatTimePrecise(saveData.medals[stage.id].bestTimeMs);
    el.prevBestLine.style.display = isFirstClear ? 'none' : 'flex';
    el.completeScore.textContent = runScore.toLocaleString();
    el.completeDateTime.textContent = formatDateTime(completedAt);

    renderMissedFactsInto(
      el.completeMissedList,
      '🌟 Flawless Accuracy! Zero equations missed on this mission!'
    );

    // Configure Next Mission button
    const currentIdx = STAGES.findIndex((s) => s.id === stage.id);
    const nextStage = currentIdx >= 0 && currentIdx + 1 < STAGES.length ? STAGES[currentIdx + 1] : null;
    if (nextStage && isStageUnlocked(nextStage)) {
      el.btnNextLevel.classList.remove('hidden');
      el.btnNextLevel.textContent = `▶ Next: ${nextStage.shortLabel}`;
      el.btnNextLevel.onclick = () => {
        selectStage(nextStage.id);
        startMission(nextStage.id);
      };
    } else {
      el.btnNextLevel.classList.add('hidden');
    }

    el.levelCompleteModal.classList.remove('hidden');
  }

  function triggerGameOver() {
    game.state = 'ended';
    sfx.gameOver();

    el.goLevelName.textContent = game.stage ? game.stage.title : '—';
    el.goScore.textContent = game.score.toLocaleString();
    el.goTime.textContent = formatTimeLive(game.elapsedMs);

    renderMissedFactsInto(
      el.gameOverMissedList,
      'No missed equations recorded — watch out for descending ships!'
    );

    el.gameOverModal.classList.remove('hidden');
  }

  /* =========================================================================
   * 12. HUD UPDATER
   * ========================================================================= */
  function updateHUD() {
    if (!game.stage) return;
    el.hudLevelName.textContent = game.stage.title;
    el.hudWave.textContent = game.inBossPhase
      ? '👾 BOSS'
      : `${game.waveIndex + 1} / ${game.stage.waveCount}`;
    el.hudScore.textContent = game.score.toLocaleString();
    el.hudStreak.textContent = `${game.streak} 🔥 (×${game.multiplier})`;

    // 8-pip Shield Repair progress bar
    const progressInCycle = game.streak % 8;
    let pipsHtml = '';
    for (let i = 0; i < 8; i++) {
      pipsHtml += `<span class="repair-pip${i < progressInCycle ? ' filled' : ''}"></span>`;
    }
    el.hudRepairPips.innerHTML = pipsHtml;

    // Health Hearts
    let heartsHtml = '';
    for (let i = 0; i < MAX_HP; i++) {
      heartsHtml += `<span class="hp-heart${i >= game.hp ? ' lost' : ''}">❤️</span>`;
    }
    el.hudHealth.innerHTML = heartsHtml;

    const existingMedal = saveData.medals[game.stage.id];
    el.hudBestTime.textContent = existingMedal
      ? `(Best ${formatTimeLive(existingMedal.bestTimeMs)})`
      : '';
    el.hudTimer.textContent = formatTimeLive(game.elapsedMs);
  }

  /* =========================================================================
   * 13. SIMULATION UPDATE & CANVAS RENDERING
   * ========================================================================= */
  function updateSimulation(dt) {
    // Twinkling starfield always animates gently unless paused
    for (const st of stars) {
      st.y += st.speed * dt;
      st.phase += dt * 2.5;
      if (st.y > CANVAS_H) {
        st.y = 0;
        st.x = Math.random() * CANVAS_W;
      }
    }

    if (game.state !== 'playing') return;

    // Advance Live HUD Stopwatch ONLY while playing!
    game.elapsedMs += dt * 1000;
    el.hudTimer.textContent = formatTimeLive(game.elapsedMs);

    if (game.transitionTimer > 0) {
      game.transitionTimer = Math.max(0, game.transitionTimer - dt);
    }
    if (game.screenShake > 0) {
      game.screenShake = Math.max(0, game.screenShake - dt);
    }
    if (game.shieldFlash > 0) {
      game.shieldFlash = Math.max(0, game.shieldFlash - dt);
    }

    // Smoothly track turret toward locked target
    if (game.lockedTarget) {
      const desired = Math.atan2(game.lockedTarget.y - PLAYER_Y, game.lockedTarget.x - PLAYER_X);
      game.turretAngle += (desired - game.turretAngle) * Math.min(1, dt * 12);
    }

    // Update Aliens (Space Invaders horizontal march + edge step-down)
    if (!game.inBossPhase && game.aliens.length > 0) {
      const speed = game.stage.marchSpeed;
      let hitEdge = false;
      for (const alien of game.aliens) {
        alien.x += game.marchDir * speed * dt;
        if (game.marchDir > 0 && alien.x + alien.w / 2 >= CANVAS_W - 26) hitEdge = true;
        if (game.marchDir < 0 && alien.x - alien.w / 2 <= 26) hitEdge = true;
      }

      if (hitEdge) {
        game.marchDir *= -1;
        for (const alien of game.aliens) {
          alien.y += game.stage.stepDown;
        }
      }

      // Subtle retro Space Invaders march beat
      game.marchTickAccum += dt;
      if (game.marchTickAccum >= 0.65) {
        game.marchTickAccum = 0;
        game.marchToggle = !game.marchToggle;
        sfx.marchTick(game.marchToggle);
      }

      // Check if an alien ship reached the bottom defense line!
      const breached = game.aliens.filter((a) => a.y + a.h / 2 >= DEFENSE_Y);
      if (breached.length > 0) {
        // Pick the lowest/closest breaching ship first
        breached.sort((a, b) => Math.hypot(a.x - PLAYER_X, a.y - PLAYER_Y) - Math.hypot(b.x - PLAYER_X, b.y - PLAYER_Y));
        const invader = breached[0];
        sfx.breach();
        spawnExplosion(invader.x, DEFENSE_Y, '#ff5470', 28);
        recordMissedFact(invader.a, invader.b, invader.answer, 'Ship reached bottom');
        game.aliens = game.aliens.filter((a) => a !== invader);

        // Planetary shield shockwave pushes remaining formation back up slightly
        // so each bottom breach is a distinct single-ship event
        for (const rem of game.aliens) {
          rem.y = Math.max(68, rem.y - 52);
        }

        applyPlayerDamage('Alien breached shield!');
        if (game.state === 'playing') {
          game.lockedTarget = null;
          checkWaveProgress();
        }
      } else {
        recomputeLockedTarget(false);
      }
    }

    // Update Boss
    if (game.inBossPhase && game.boss && game.state === 'playing') {
      const b = game.boss;
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      b.x += b.vx * dt;
      if (b.x + b.w / 2 >= CANVAS_W - 32) {
        b.x = CANVAS_W - 32 - b.w / 2;
        b.vx = -Math.abs(b.vx);
      } else if (b.x - b.w / 2 <= 32) {
        b.x = 32 + b.w / 2;
        b.vx = Math.abs(b.vx);
      }

      b.y += b.vy * dt;
      if (b.y + b.h / 2 >= DEFENSE_Y) {
        // Boss slammed into defense shield -> player loses 1 HP, boss rebounds upward
        sfx.breach();
        spawnExplosion(b.x, DEFENSE_Y, '#ff5470', 34);
        recordMissedFact(b.a, b.b, b.answer, 'Boss reached bottom');
        b.y = 112;
        applyPlayerDamage('Boss breached shield!');
      }
    }

    // Update Lasers, Particles & Popups
    for (const l of game.lasers) l.life -= dt;
    game.lasers = game.lasers.filter((l) => l.life > 0);

    for (const p of game.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    game.particles = game.particles.filter((p) => p.life > 0);

    for (const pop of game.popups) {
      pop.y -= 28 * dt;
      pop.life -= dt;
    }
    game.popups = game.popups.filter((pop) => pop.life > 0);
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawAlienShip(alien, isTarget, animTime) {
    const { x, y, w, h, hue } = alien;
    const bob = Math.sin(animTime * 5 + alien.col) * 2.2;
    const cy = y + bob;

    ctx.save();
    ctx.translate(x, cy);

    // Highlighted Target Reticle & Glow
    if (isTarget) {
      const pulse = 1 + Math.sin(animTime * 9) * 0.06;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.shadowColor = '#ffd147';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#ffd147';
      ctx.lineWidth = 3;

      const bw = w / 2 + 12;
      const bh = h / 2 + 11;
      const corner = 12;
      // Corner brackets
      ctx.beginPath();
      ctx.moveTo(-bw, -bh + corner); ctx.lineTo(-bw, -bh); ctx.lineTo(-bw + corner, -bh);
      ctx.moveTo(bw - corner, -bh); ctx.lineTo(bw, -bh); ctx.lineTo(bw, -bh + corner);
      ctx.moveTo(-bw, bh - corner); ctx.lineTo(-bw, bh); ctx.lineTo(-bw + corner, bh);
      ctx.moveTo(bw - corner, bh); ctx.lineTo(bw, bh); ctx.lineTo(bw, bh - corner);
      ctx.stroke();

      // TARGET tag above ship
      ctx.fillStyle = '#ffd147';
      drawRoundedRect(-30, -bh - 18, 60, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#091024';
      ctx.font = '900 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TARGET', 0, -bh - 10.5);
      ctx.restore();
    }

    // Space Invader Hull Wings & Thrusters
    const bodyColor = isTarget ? '#ffd147' : `hsl(${hue}, 82%, 58%)`;
    const darkPanel = isTarget ? '#19224a' : '#0d1533';

    // Animated thruster legs
    const legOffset = game.marchToggle ? 3 : -3;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-w / 2 + 8, h / 2 - 4, 10, 7 + legOffset * 0.4);
    ctx.fillRect(w / 2 - 18, h / 2 - 4, 10, 7 - legOffset * 0.4);

    // Antennae
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-22, -h / 2 + 4); ctx.lineTo(-30, -h / 2 - 7);
    ctx.moveTo(22, -h / 2 + 4); ctx.lineTo(30, -h / 2 - 7);
    ctx.stroke();

    // Main Saucer / Hull
    ctx.fillStyle = darkPanel;
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = isTarget ? 3 : 2;
    drawRoundedRect(-w / 2, -h / 2, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // Equation Text on Ship
    ctx.fillStyle = isTarget ? '#ffffff' : '#dce8ff';
    ctx.font = `${isTarget ? '900 19px' : '800 17px'} "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${alien.a} × ${alien.b}`, 0, 1);

    ctx.restore();
  }

  function drawBossShip(boss, animTime) {
    const { x, y, w, h } = boss;
    const pulse = 1 + Math.sin(animTime * 7) * 0.03;

    ctx.save();
    ctx.translate(x, y);

    // Boss HP Bar above ship
    const barW = w + 20;
    const barH = 11;
    const barY = -h / 2 - 30;
    ctx.fillStyle = 'rgba(8, 13, 30, 0.9)';
    ctx.strokeStyle = boss.accent;
    ctx.lineWidth = 1.5;
    drawRoundedRect(-barW / 2, barY, barW, barH, 5);
    ctx.fill();
    ctx.stroke();

    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = hpRatio > 0.35 ? boss.color : '#ff3b5c';
    drawRoundedRect(-barW / 2 + 2, barY + 2, (barW - 4) * hpRatio, barH - 4, 3);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${boss.name} (${boss.hp}/${boss.maxHp} HP)`, 0, barY - 7);

    // Emperor Crown if Grand Master Boss
    if (boss.variant === 'emperor') {
      ctx.fillStyle = '#ffd147';
      ctx.strokeStyle = '#ff4fd8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-42, -h / 2);
      ctx.lineTo(-52, -h / 2 - 20);
      ctx.lineTo(-22, -h / 2 - 9);
      ctx.lineTo(0, -h / 2 - 24);
      ctx.lineTo(22, -h / 2 - 9);
      ctx.lineTo(52, -h / 2 - 20);
      ctx.lineTo(42, -h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Side Wing Cannons
    ctx.scale(pulse, pulse);
    ctx.fillStyle = boss.hitFlash > 0 ? '#ffffff' : boss.color;
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 22, 8);
    ctx.lineTo(-w / 2 + 12, -h / 2 + 8);
    ctx.lineTo(-w / 2 + 12, h / 2 - 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w / 2 + 22, 8);
    ctx.lineTo(w / 2 - 12, -h / 2 + 8);
    ctx.lineTo(w / 2 - 12, h / 2 - 4);
    ctx.closePath();
    ctx.fill();

    // Armored Core Hull
    ctx.fillStyle = boss.hitFlash > 0 ? '#ffd147' : '#111a3d';
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = 22;
    drawRoundedRect(-w / 2, -h / 2, w, h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glowing Equation Core
    ctx.fillStyle = '#070c22';
    ctx.strokeStyle = boss.accent;
    ctx.lineWidth = 2;
    drawRoundedRect(-68, -22, 136, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${boss.a} × ${boss.b}`, 0, 1);

    ctx.restore();
  }

  function drawPlayerShip() {
    ctx.save();
    ctx.translate(PLAYER_X, PLAYER_Y);

    // Faint Auto-Lock Laser Sight to Target
    if (game.lockedTarget && game.state === 'playing') {
      ctx.save();
      ctx.setLineDash([6, 7]);
      ctx.strokeStyle = 'rgba(255, 209, 71, 0.28)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(game.lockedTarget.x - PLAYER_X, game.lockedTarget.y - PLAYER_Y);
      ctx.stroke();
      ctx.restore();
    }

    // Swivel Laser Turret Barrel
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(game.turretAngle + Math.PI / 2);
    ctx.fillStyle = '#38e8ff';
    drawRoundedRect(-5, -24, 10, 22, 3);
    ctx.fill();
    ctx.restore();

    // Starfighter Wings & Fuselage
    ctx.fillStyle = '#1e3578';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(34, 16);
    ctx.lineTo(14, 12);
    ctx.lineTo(0, 19);
    ctx.lineTo(-14, 12);
    ctx.lineTo(-34, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Glow
    ctx.fillStyle = '#ffd147';
    ctx.beginPath();
    ctx.arc(0, -2, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderCanvas(animTime) {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.save();
    if (game.screenShake > 0) {
      const mag = game.screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Twinkling Starfield
    for (const st of stars) {
      const alpha = 0.38 + 0.45 * Math.sin(st.phase);
      ctx.fillStyle = `rgba(215, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Planetary Defense Shield Line
    ctx.save();
    ctx.strokeStyle = game.shieldFlash > 0 ? '#ff5470' : 'rgba(56, 232, 255, 0.42)';
    ctx.lineWidth = game.shieldFlash > 0 ? 4 : 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(16, DEFENSE_Y);
    ctx.lineTo(CANVAS_W - 16, DEFENSE_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(56, 232, 255, 0.55)';
    ctx.font = '700 10px "Segoe UI", sans-serif';
    ctx.fillText('DEFENSE SHIELD LINE', 22, DEFENSE_Y - 6);
    ctx.restore();

    if (game.shieldFlash > 0) {
      ctx.fillStyle = `rgba(255, 64, 96, ${(game.shieldFlash * 0.35).toFixed(2)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Draw Alien Ships (non-targets first, locked target on top so reticle is never occluded)
    for (const alien of game.aliens) {
      if (alien !== game.lockedTarget) {
        drawAlienShip(alien, false, animTime);
      }
    }
    if (game.lockedTarget && !game.lockedTarget.isBoss) {
      drawAlienShip(game.lockedTarget, true, animTime);
    }

    // Draw Boss
    if (game.inBossPhase && game.boss) {
      drawBossShip(game.boss, animTime);
    }

    // Draw Lasers
    for (const l of game.lasers) {
      const alpha = l.life / l.maxLife;
      ctx.save();
      ctx.strokeStyle = l.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 5;
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Player Defender Ship
    drawPlayerShip();

    // Draw Explosion Particles
    for (const p of game.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Floating Score / Status Popups
    for (const pop of game.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.fillStyle = pop.color;
      ctx.font = '900 16px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#040817';
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // Wave / Boss Announcement Banner
    if (game.transitionTimer > 0) {
      const alpha = Math.min(1, game.transitionTimer * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(7, 12, 30, 0.82)';
      ctx.strokeStyle = game.bannerColor;
      ctx.lineWidth = 2;
      drawRoundedRect(CANVAS_W / 2 - 210, CANVAS_H / 2 - 36, 420, 72, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = game.bannerColor;
      ctx.font = '900 22px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(game.bannerText, CANVAS_W / 2, CANVAS_H / 2 - 6);

      ctx.fillStyle = '#e6eeff';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.fillText(game.bannerSubtext, CANVAS_W / 2, CANVAS_H / 2 + 18);
      ctx.restore();
    }

    ctx.restore();
  }

  let lastFrameTs = performance.now();
  function mainLoop(now) {
    const rawDt = (now - lastFrameTs) / 1000;
    lastFrameTs = now;
    // Clamp dt so background tab switches never jump ships down the screen
    const dt = Math.min(0.05, Math.max(0, rawDt));

    updateSimulation(dt);
    if (game.state === 'playing' || game.state === 'paused' || game.state === 'ended') {
      renderCanvas(now / 1000);
    }
    requestAnimationFrame(mainLoop);
  }

  /* =========================================================================
   * 14. CLIENT-SIDE DOWNLOAD GENERATOR (ZIP ARCHIVE + STANDALONE HTML)
   *     Packages all game code & artifacts cleanly on any static web server.
   * ========================================================================= */
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(files) {
    const encoder = new TextEncoder();
    const entries = files.map((f) => {
      const nameBytes = encoder.encode(f.name);
      const dataBytes = typeof f.content === 'string' ? encoder.encode(f.content) : f.content;
      return { nameBytes, dataBytes, crc: crc32(dataBytes), offset: 0 };
    });

    let localSize = 0;
    let centralSize = 0;
    entries.forEach((e) => {
      e.offset = localSize;
      localSize += 30 + e.nameBytes.length + e.dataBytes.length;
      centralSize += 46 + e.nameBytes.length;
    });

    const totalSize = localSize + centralSize + 22;
    const out = new Uint8Array(totalSize);
    const view = new DataView(out.buffer);
    let ptr = 0;

    entries.forEach((e) => {
      view.setUint32(ptr, 0x04034b50, true); // Local file header signature
      view.setUint16(ptr + 4, 20, true);     // Version needed
      view.setUint16(ptr + 6, 0, true);      // Flags
      view.setUint16(ptr + 8, 0, true);      // Compression: 0 = STORE
      view.setUint16(ptr + 10, 0, true);     // Mod time
      view.setUint16(ptr + 12, 0, true);     // Mod date
      view.setUint32(ptr + 14, e.crc, true);
      view.setUint32(ptr + 18, e.dataBytes.length, true);
      view.setUint32(ptr + 22, e.dataBytes.length, true);
      view.setUint16(ptr + 26, e.nameBytes.length, true);
      view.setUint16(ptr + 28, 0, true);
      out.set(e.nameBytes, ptr + 30);
      out.set(e.dataBytes, ptr + 30 + e.nameBytes.length);
      ptr += 30 + e.nameBytes.length + e.dataBytes.length;
    });

    const centralStart = ptr;
    entries.forEach((e) => {
      view.setUint32(ptr, 0x02014b50, true); // Central directory header
      view.setUint16(ptr + 4, 20, true);
      view.setUint16(ptr + 6, 20, true);
      view.setUint16(ptr + 8, 0, true);
      view.setUint16(ptr + 10, 0, true);
      view.setUint16(ptr + 12, 0, true);
      view.setUint16(ptr + 14, 0, true);
      view.setUint32(ptr + 16, e.crc, true);
      view.setUint32(ptr + 20, e.dataBytes.length, true);
      view.setUint32(ptr + 24, e.dataBytes.length, true);
      view.setUint16(ptr + 28, e.nameBytes.length, true);
      view.setUint16(ptr + 30, 0, true);
      view.setUint16(ptr + 32, 0, true);
      view.setUint16(ptr + 34, 0, true);
      view.setUint16(ptr + 36, 0, true);
      view.setUint32(ptr + 38, 0, true);
      view.setUint32(ptr + 42, e.offset, true);
      out.set(e.nameBytes, ptr + 46);
      ptr += 46 + e.nameBytes.length;
    });

    // End of central directory record
    view.setUint32(ptr, 0x06054b50, true);
    view.setUint16(ptr + 4, 0, true);
    view.setUint16(ptr + 6, 0, true);
    view.setUint16(ptr + 8, entries.length, true);
    view.setUint16(ptr + 10, entries.length, true);
    view.setUint32(ptr + 12, centralSize, true);
    view.setUint32(ptr + 16, centralStart, true);
    view.setUint16(ptr + 20, 0, true);

    return new Blob([out], { type: 'application/zip' });
  }

  async function fetchGameSources() {
    let htmlText = '';
    let cssText = '';
    let jsText = '';

    try {
      const [hRes, cRes, jRes] = await Promise.all([
        fetch('index.html', { cache: 'no-cache' }),
        fetch('styles.css', { cache: 'no-cache' }),
        fetch('game.js', { cache: 'no-cache' })
      ]);
      if (hRes.ok && cRes.ok && jRes.ok) {
        [htmlText, cssText, jsText] = await Promise.all([
          hRes.text(),
          cRes.text(),
          jRes.text()
        ]);
      }
    } catch {
      // Fallback for offline file:// protocol
    }

    if (!cssText) {
      cssText = Array.from(document.styleSheets)
        .map((sheet) => {
          try {
            return Array.from(sheet.cssRules).map((r) => r.cssText).join('\n');
          } catch {
            return '';
          }
        })
        .join('\n');
    }
    if (!htmlText) {
      htmlText = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    }
    return { htmlText, cssText, jsText };
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function downloadZipBundle() {
    const { htmlText, cssText, jsText } = await fetchGameSources();
    const readme = [
      'Galactic Math Invaders — Multiplication 1 to 12',
      '===============================================',
      '100% Static Web Game (HTML5 Canvas + SVG + Web Audio API, zero external assets).',
      '',
      'Files included:',
      '  - index.html : Game layout & UI modals',
      '  - styles.css : Cosmic arcade styles',
      '  - game.js    : Space Invaders engine, bosses, Web Audio synth & Trophy Room',
      '',
      'Deploy all files to any static web server or open index.html directly in a browser.'
    ].join('\n');

    const files = [
      { name: 'index.html', content: htmlText },
      { name: 'styles.css', content: cssText },
      { name: 'README.txt', content: readme }
    ];
    if (jsText) {
      files.push({ name: 'game.js', content: jsText });
    }
    const zipBlob = createZipBlob(files);
    triggerBlobDownload(zipBlob, 'galactic-math-invaders.zip');
  }

  async function downloadStandaloneHtml() {
    const { htmlText, cssText, jsText } = await fetchGameSources();
    let bundled = htmlText.replace(
      /<link[^>]*href=["']styles\.css["'][^>]*>/i,
      () => `<style>\n${cssText}\n</style>`
    );
    if (jsText) {
      bundled = bundled.replace(
        /<script[^>]*src=["']game\.js["'][^>]*><\/script>/i,
        () => `<script>\n${jsText}\n</script>`
      );
    }
    const blob = new Blob([bundled], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, 'galactic-math-invaders-standalone.html');
  }

  /* =========================================================================
   * 15. EVENT LISTENERS & KEYBOARD CONTROLS
   * ========================================================================= */
  function fireTypedInput() {
    const raw = el.answerInput.value.trim();
    if (!raw) return;
    const val = Number.parseInt(raw, 10);
    if (Number.isNaN(val)) {
      el.answerInput.value = '';
      return;
    }
    submitAnswer(val);
  }

  el.btnStartSelected.addEventListener('click', () => startMission(selectedStageId));
  el.btnQuickDefault.addEventListener('click', () => {
    selectStage('L1');
    startMission('L1');
  });

  el.btnMute.addEventListener('click', () => {
    sfx.setMuted(!sfx.muted);
    updateMuteButton();
  });

  el.btnPause.addEventListener('click', () => {
    if (game.state === 'playing') pauseGame();
    else if (game.state === 'paused') resumeGame();
  });
  el.btnResume.addEventListener('click', resumeGame);
  el.btnRestartPaused.addEventListener('click', () => startMission(game.stage.id));
  el.btnQuitPaused.addEventListener('click', showMenuScreen);
  el.btnMenuFromGame.addEventListener('click', showMenuScreen);

  // Typing & Fire buttons
  el.answerInput.addEventListener('input', () => {
    el.answerInput.value = el.answerInput.value.replace(/[^0-9]/g, '');
  });
  el.answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      fireTypedInput();
    }
  });
  el.btnClearInput.addEventListener('click', () => {
    el.answerInput.value = el.answerInput.value.slice(0, -1);
  });
  el.btnFireTyped.addEventListener('click', fireTypedInput);

  // Global keyboard handler so players can type digits & fire without clicking the input box!
  window.addEventListener('keydown', (e) => {
    const anyModalOpen =
      !el.levelCompleteModal.classList.contains('hidden') ||
      !el.gameOverModal.classList.contains('hidden') ||
      !el.trophyModal.classList.contains('hidden') ||
      !el.historyModal.classList.contains('hidden') ||
      !el.downloadModal.classList.contains('hidden');

    if (anyModalOpen) {
      if (e.key === 'Escape') {
        if (!el.historyModal.classList.contains('hidden')) closeHistoryModal();
        else if (!el.trophyModal.classList.contains('hidden')) closeTrophyRoom();
        else if (!el.downloadModal.classList.contains('hidden')) el.downloadModal.classList.add('hidden');
      }
      return;
    }

    if (game.state === 'playing' || game.state === 'paused') {
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        e.preventDefault();
        if (game.state === 'playing') pauseGame();
        else resumeGame();
        return;
      }
    }

    if (game.state !== 'playing') return;
    if (document.activeElement === el.answerInput) return;

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      if (el.answerInput.value.length < 4) {
        el.answerInput.value += e.key;
      }
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      el.answerInput.value = el.answerInput.value.slice(0, -1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (el.answerInput.value.trim().length > 0) {
        e.preventDefault();
        fireTypedInput();
      }
    }
  });

  // Auto-pause when browser tab loses visibility so timer & ships never run unattended
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'playing') {
      pauseGame();
    }
  });

  // Level Complete & Game Over modal actions
  el.btnReplayComplete.addEventListener('click', () => startMission(game.stage.id));
  el.btnCompleteTrophies.addEventListener('click', () => {
    el.levelCompleteModal.classList.add('hidden');
    openTrophyRoom();
  });
  el.btnCompleteMenu.addEventListener('click', showMenuScreen);
  el.btnRetryGameOver.addEventListener('click', () => startMission(game.stage.id));
  el.btnGameOverMenu.addEventListener('click', showMenuScreen);

  // Trophy Room & Clear Confirmation
  el.btnOpenTrophies.addEventListener('click', openTrophyRoom);
  el.btnCloseTrophies.addEventListener('click', closeTrophyRoom);
  el.btnCloseTrophiesBottom.addEventListener('click', closeTrophyRoom);

  el.btnClearTrophiesPrompt.addEventListener('click', () => {
    el.clearConfirmBox.classList.remove('hidden');
  });
  el.btnConfirmClearNo.addEventListener('click', () => {
    el.clearConfirmBox.classList.add('hidden');
  });
  el.btnConfirmClearYes.addEventListener('click', () => {
    saveData.medals = {};
    persistSave();
    selectedStageId = 'L1';
    el.clearConfirmBox.classList.add('hidden');
    renderTrophyRoom();
    renderLevelSelect();
    if (game.state !== 'menu') {
      showMenuScreen();
    }
  });

  // Speed History Modal
  el.btnCloseHistory.addEventListener('click', closeHistoryModal);
  el.btnCloseHistoryBottom.addEventListener('click', closeHistoryModal);
  el.btnReplayFromHistory.addEventListener('click', () => {
    const id = historyInspectStageId;
    closeHistoryModal();
    closeTrophyRoom();
    if (id) {
      selectStage(id);
      startMission(id);
    }
  });

  // Download Game & Artifacts Modal
  el.btnOpenDownload.addEventListener('click', () => {
    if (game.state === 'playing') pauseGame();
    el.downloadModal.classList.remove('hidden');
  });
  el.btnCloseDownload.addEventListener('click', () => {
    el.downloadModal.classList.add('hidden');
  });
  el.btnDownloadZip.addEventListener('click', downloadZipBundle);
  el.btnDownloadStandalone.addEventListener('click', downloadStandaloneHtml);

  /* =========================================================================
   * 16. INITIALIZE
   * ========================================================================= */
  updateMuteButton();
  renderLevelSelect();
  requestAnimationFrame(mainLoop);
})();

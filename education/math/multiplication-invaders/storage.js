/**
 * Persistent Trophy Room & Run History Manager backed by localStorage.
 */
const STORAGE_KEY = 'multiplicationInvaders_save_v1';

class GameStorage {
  constructor() {
    this.state = this._load();
  }

  _defaultState() {
    return {
      muted: false,
      medals: {},   // { [levelId]: { levelId, durationMs, score, accuracy, completedAtIso, completedAtText, tier } }
      history: {}   // { [levelId]: [ { runNumber, completed, durationMs, vsPreviousMs, accuracy, score, dateIso, dateText, failReason } ] }
    };
  }

  _load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._defaultState();
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        medals: parsed.medals && typeof parsed.medals === 'object' ? parsed.medals : {},
        history: parsed.history && typeof parsed.history === 'object' ? parsed.history : {}
      };
    } catch (_) {
      return this._defaultState();
    }
  }

  _save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_) {
      // Ignore storage quota errors gracefully
    }
  }

  isMuted() {
    return this.state.muted;
  }

  setMuted(muted) {
    this.state.muted = Boolean(muted);
    this._save();
  }

  getMedal(levelId) {
    return this.state.medals[levelId] || null;
  }

  getAllMedals() {
    return this.state.medals;
  }

  getHistory(levelId) {
    return Array.isArray(this.state.history[levelId]) ? this.state.history[levelId] : [];
  }

  /**
   * Computes medal visual tier based on completion speed and accuracy.
   */
  computeTier(durationMs, accuracy, shipCount) {
    const secPerTarget = (durationMs / 1000) / Math.max(1, shipCount);
    if (accuracy >= 95 && secPerTarget <= 3.5) return 'PLATINUM';
    if (accuracy >= 88 && secPerTarget <= 5.5) return 'GOLD';
    if (accuracy >= 75) return 'SILVER';
    return 'BRONZE';
  }

  /**
   * Records a completed or failed run in history, and creates/updates the level's Medal if completed.
   * Returns metadata about personal records and previous completion delta.
   */
  recordRun({ levelId, completed, durationMs, score, accuracy, targetCount, failReason = null }) {
    const now = new Date();
    const dateIso = now.toISOString();
    const dateText = GameStorage.formatDateTime(now);

    if (!Array.isArray(this.state.history[levelId])) {
      this.state.history[levelId] = [];
    }
    const runs = this.state.history[levelId];
    const runNumber = runs.length + 1;

    // Find most recent COMPLETED run before this one to compute vsPrevious
    let prevCompletedRun = null;
    for (let i = runs.length - 1; i >= 0; i--) {
      if (runs[i].completed) {
        prevCompletedRun = runs[i];
        break;
      }
    }

    let vsPreviousMs = null;
    if (completed && prevCompletedRun) {
      // Negative means faster than previous completed run; positive means slower
      vsPreviousMs = durationMs - prevCompletedRun.durationMs;
    }

    const entry = {
      runNumber,
      completed: Boolean(completed),
      durationMs: Math.max(0, Math.round(durationMs)),
      vsPreviousMs: vsPreviousMs !== null ? Math.round(vsPreviousMs) : null,
      accuracy: Math.round(accuracy * 10) / 10,
      score: Math.round(score),
      dateIso,
      dateText,
      failReason
    };
    runs.push(entry);

    let isFirstMedal = false;
    let beatBestTime = false;
    let previousBestMs = null;
    const existingMedal = this.state.medals[levelId] || null;

    if (completed) {
      const earnedTier = this.computeTier(entry.durationMs, entry.accuracy, targetCount);
      if (!existingMedal) {
        isFirstMedal = true;
        this.state.medals[levelId] = {
          levelId,
          durationMs: entry.durationMs,
          score: entry.score,
          accuracy: entry.accuracy,
          completedAtIso: dateIso,
          completedAtText: dateText,
          tier: earnedTier
        };
      } else {
        previousBestMs = existingMedal.durationMs;
        if (entry.durationMs < existingMedal.durationMs) {
          beatBestTime = true;
          this.state.medals[levelId] = {
            levelId,
            durationMs: entry.durationMs,
            score: entry.score,
            accuracy: entry.accuracy,
            completedAtIso: dateIso,
            completedAtText: dateText,
            tier: earnedTier
          };
        }
      }
    }

    this._save();

    return {
      entry,
      medal: this.state.medals[levelId] || null,
      isFirstMedal,
      beatBestTime,
      previousBestMs,
      vsPreviousMs: entry.vsPreviousMs
    };
  }

  /**
   * Clears all unlocked medals AND all run histories, re-locking Master & Grand Master levels.
   */
  clearTrophyRoom() {
    const muted = this.state.muted;
    this.state = this._defaultState();
    this.state.muted = muted;
    this._save();
  }

  static formatDuration(ms) {
    const safeMs = Math.max(0, Math.round(ms));
    const minutes = Math.floor(safeMs / 60000);
    const seconds = Math.floor((safeMs % 60000) / 1000);
    const centis = Math.floor((safeMs % 1000) / 10);
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    const cc = String(centis).padStart(2, '0');
    return `${mm}:${ss}.${cc}`;
  }

  static formatDeltaSeconds(deltaMs) {
    if (deltaMs === null || deltaMs === undefined) return '—';
    const absSec = (Math.abs(deltaMs) / 1000).toFixed(2);
    if (Math.abs(deltaMs) < 10) return '0.00s (Tied)';
    if (deltaMs < 0) return `▲ -${absSec}s faster`;
    return `▼ +${absSec}s slower`;
  }

  static formatDateTime(dateObj) {
    try {
      return dateObj.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (_) {
      return dateObj.toISOString();
    }
  }
}

window.GameStorage = GameStorage;

import type { GameState } from './types';

/**
 * Progress persistence boundary. LocalProgressRepo keeps progress in
 * this browser only (localStorage). It is NOT a secure or synced
 * backend; swap in an API-backed implementation when MAWTEN has one.
 */
export interface ProgressRepo {
  load(caseId: string): GameState | null;
  save(state: GameState): void;
  clear(caseId: string): void;
}

const key = (caseId: string) => `mawten.detective.${caseId}.v2`;

export const localProgressRepo: ProgressRepo = {
  load(caseId) {
    try {
      const raw = localStorage.getItem(key(caseId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GameState;
      return parsed.version === 1 ? parsed : null;
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(key(state.caseId), JSON.stringify(state));
    } catch {
      /* storage full or disabled — game continues in memory */
    }
  },
  clear(caseId) {
    try {
      localStorage.removeItem(key(caseId));
    } catch {
      /* ignore */
    }
  },
};

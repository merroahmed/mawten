import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { BoardState, CaseProgress, Lang, SaveData, T } from './types';
import { CASES } from '../cases';
import { setMuted, setVolume } from './sound';

// ── Persistence ──────────────────────────────────────────────
// Progress lives in this browser (localStorage). The rest of the
// app only talks to the store, so an account-backed save can
// replace `load`/`persist` later without touching the screens.

const KEY = 'mawten.detective.v3';

export const emptyBoard = (): BoardState => ({ items: [], links: [], view: { x: 0, y: 0, z: 0.8 } });

export const emptyCase = (): CaseProgress => ({
  storySeen: false,
  opened: [],
  cardsRead: [],
  board: emptyBoard(),
  attempts: 0,
  solved: false,
});

function initialLang(saved?: Lang): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'ar' || q === 'en') return q;
  if (saved) return saved;
  try {
    const site = JSON.parse(localStorage.getItem('mawten.prefs.v1') || '{}');
    if (site.lang === 'ar' || site.lang === 'en') return site.lang;
  } catch {
    /* ignore */
  }
  return 'ar';
}

function load(): SaveData {
  let saved: Partial<SaveData> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    /* ignore */
  }
  return {
    v: 3,
    lang: initialLang(saved.lang),
    muted: saved.muted ?? false,
    volume: saved.volume ?? 0.9,
    cases: saved.cases ?? {},
  };
}

function persist(d: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage full or blocked: the game keeps running in memory */
  }
}

// ── Case status ────────────────────────────────────────────────

export type CaseStatus = 'open' | 'progress' | 'solved' | 'locked' | 'soon';

export function caseStatus(d: SaveData, id: string): CaseStatus {
  const i = CASES.findIndex((c) => c.id === id);
  const entry = CASES[i];
  if (!entry) return 'locked';
  const p = d.cases[id];
  if (p?.solved) return 'solved';
  // Every case is open: the player starts whichever one they like.
  if (entry.comingSoon || !entry.load) return 'soon';
  if (p && (p.storySeen || p.opened.length || p.attempts)) return 'progress';
  return 'open';
}

// ── Context ──────────────────────────────────────────────────

interface Store {
  data: SaveData;
  lang: Lang;
  dir: 'rtl' | 'ltr';
  /** Pick the current language of a bilingual text. */
  t: (x: T | undefined) => string;
  /** Inline bilingual string. */
  L: (en: string, ar: string) => string;
  setLang: (l: Lang) => void;
  setMute: (m: boolean) => void;
  setVol: (v: number) => void;
  progress: (caseId: string) => CaseProgress;
  update: (caseId: string, fn: (p: CaseProgress) => CaseProgress) => void;
  resetCase: (caseId: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SaveData>(load);

  useEffect(() => {
    const t = setTimeout(() => persist(data), 250);
    return () => clearTimeout(t);
  }, [data]);

  useEffect(() => {
    document.documentElement.lang = data.lang;
    document.documentElement.dir = data.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = data.lang === 'ar' ? 'موطن — ملفات المحقق' : 'MAWTEN — Detective Files';
  }, [data.lang]);

  useEffect(() => {
    setMuted(data.muted);
  }, [data.muted]);
  useEffect(() => {
    setVolume(data.volume);
  }, [data.volume]);

  const update = useCallback((caseId: string, fn: (p: CaseProgress) => CaseProgress) => {
    setData((d) => ({ ...d, cases: { ...d.cases, [caseId]: fn(d.cases[caseId] ?? emptyCase()) } }));
  }, []);

  const value = useMemo<Store>(() => {
    const lang = data.lang;
    return {
      data,
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      t: (x) => (x ? (lang === 'ar' ? x.ar : x.en) : ''),
      L: (en, ar) => (lang === 'ar' ? ar : en),
      setLang: (l) => setData((d) => ({ ...d, lang: l })),
      setMute: (m) => setData((d) => ({ ...d, muted: m })),
      setVol: (v) => setData((d) => ({ ...d, volume: v })),
      progress: (id) => data.cases[id] ?? emptyCase(),
      update,
      resetCase: (id) =>
        setData((d) => {
          const old = d.cases[id];
          // Keep the solved flag and best score: only the investigation restarts.
          return { ...d, cases: { ...d.cases, [id]: { ...emptyCase(), storySeen: true, solved: !!old?.solved, best: old?.best } } };
        }),
    };
  }, [data, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

/** A sealed document opens once it has been requested; every other document is always open. */
export const docOpen = (doc: { id: string; sealed?: unknown }, p: CaseProgress) => !doc.sealed || !!p.requested?.includes(doc.id);

/** Whether the player has done what a sealed document needs before it can be requested. */
export function sealNeedsMet(doc: { sealed?: { needs: { docs?: string[]; cards?: number; puzzles?: string[] } } }, p: CaseProgress) {
  const n = doc.sealed?.needs;
  if (!n) return true;
  return (n.docs ?? []).every((d) => p.opened.includes(d)) && p.cardsRead.length >= (n.cards ?? 0) && (n.puzzles ?? []).every((x) => !!p.puzzles?.[x]?.done);
}

/** Whether a puzzle of the case is solved. */
export const solved = (p: CaseProgress, id: string) => !!p.puzzles?.[id]?.done;

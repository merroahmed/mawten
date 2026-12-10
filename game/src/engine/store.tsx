import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CaseDefinition, GameState, Lang, ReportDraft, TimelineCard } from './types';
import { localProgressRepo } from './progressRepo';
import { setMuted } from './sound';

export function shuffled<T>(arr: T[], isSorted: (a: T[]) => boolean): T[] {
  const a = [...arr];
  for (let tries = 0; tries < 20; tries++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (!isSorted(a)) break;
  }
  return a;
}

export function freshState(c: CaseDefinition): GameState {
  const ids = c.timelineEvents.map((e) => e.id);
  const cards: TimelineCard[] = shuffled(c.timelineEvents, (a) => a.every((e, i) => e.id === ids[i])).map((e) => ({
    id: e.id,
    note: '',
    sourceDocId: e.sourceDocId,
  }));
  const emptyReport: ReportDraft = { suspect: '', what: '', when: '', why: '', where: '', evidence: [], timeline: [], explanation: '' };
  return {
    version: 1,
    lang: 'ar',
    caseId: c.id,
    playerName: '',
    introSeen: false,
    companionId: 'owl',
    muted: false,
    opened: [],
    marked: [],
    notes: {},
    board: { cards: [], links: [] },
    timeline: { cards },
    hintsUsed: {},
    report: emptyReport,
  };
}

/** 0 briefing · 1 gather · 2 reconstruct · 3 confirm · 4 report · 5 closed */
export function computeStage(s: GameState, c: CaseDefinition): number {
  if (s.result) return 5;
  if (!s.opened.includes('d01')) return 0;
  const gatherDocs = ['d02', 'd03', 'd04', 'd05', 'd06'];
  if (!gatherDocs.every((d) => s.opened.includes(d))) return 1;
  if (!s.timeline.savedAt) return 2;
  if (!s.opened.includes('d08')) return 3;
  void c;
  return 4;
}

export function computeProgress(s: GameState, stage: number): number {
  if (stage >= 5) return 100;
  let partial = 0;
  if (stage === 1) partial = ['d02', 'd03', 'd04', 'd05', 'd06'].filter((d) => s.opened.includes(d)).length / 5;
  return Math.round(((stage + partial) / 5) * 100);
}

interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'gold' | 'teal';
}

interface Store {
  c: CaseDefinition;
  s: GameState;
  stage: number;
  progress: number;
  hintsTotal: number;
  set: (fn: (s: GameState) => GameState) => void;
  lang: Lang;
  L: (en: string, ar: string) => string;
  reset: () => void;
  toasts: Toast[];
  toast: (text: string, tone?: Toast['tone']) => void;
  lastSaved: number;
}

const Ctx = createContext<Store | null>(null);

/** Drop event text/time that only copies a case default, so the active language shows. */
function normalize(saved: GameState, cases: Record<Lang, CaseDefinition>): GameState {
  const defaults = Object.values(cases).flatMap((c) => c.timelineEvents);
  const cards = saved.timeline.cards.map((card) => {
    const same = defaults.filter((e) => e.id === card.id);
    if (!same.length) return card;
    const { sourceLabel: _src, ...rest } = card;
    const out = { ...rest };
    if (out.text !== undefined && same.some((e) => e.text === out.text)) delete out.text;
    if (out.time !== undefined && same.some((e) => e.time === out.time)) delete out.time;
    return out;
  });
  return { ...saved, lang: saved.lang ?? 'ar', playerName: saved.playerName ?? '', timeline: { ...saved.timeline, cards } };
}

export function GameProvider({ cases, children }: { cases: Record<Lang, CaseDefinition>; children: ReactNode }) {
  const base = cases.ar;
  const [s, setS] = useState<GameState>(() => {
    const saved = localProgressRepo.load(base.id);
    return saved ? normalize(saved, cases) : freshState(base);
  });
  const caseDef = cases[s.lang] ?? base;

  useEffect(() => {
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = s.lang === 'ar' ? 'موطن — القضية 001: النموذج الأولي المفقود' : 'MAWTEN — Case 001: The Missing Prototype';
  }, [s.lang]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastSaved, setLastSaved] = useState(0);
  const tid = useRef(0);

  useEffect(() => {
    setMuted(s.muted);
  }, [s.muted]);

  // debounced autosave
  useEffect(() => {
    const t = setTimeout(() => {
      localProgressRepo.save(s);
      setLastSaved(Date.now());
    }, 300);
    return () => clearTimeout(t);
  }, [s]);

  const set = useCallback((fn: (s: GameState) => GameState) => setS((prev) => fn(prev)), []);
  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);
  const reset = useCallback(() => {
    localProgressRepo.clear(caseDef.id);
    setS((prev) => ({ ...freshState(caseDef), lang: prev.lang, muted: prev.muted, companionId: prev.companionId, playerName: prev.playerName }));
  }, [caseDef]);

  const stage = computeStage(s, caseDef);
  const value = useMemo<Store>(
    () => ({
      c: caseDef,
      s,
      stage,
      progress: computeProgress(s, stage),
      hintsTotal: Object.values(s.hintsUsed).reduce((a, b) => a + b, 0),
      set,
      lang: s.lang,
      L: (en: string, ar: string) => (s.lang === 'ar' ? ar : en),
      reset,
      toasts,
      toast,
      lastSaved,
    }),
    [caseDef, s, stage, set, reset, toasts, toast, lastSaved],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useGame outside provider');
  return v;
}

export const uid = () => Math.random().toString(36).slice(2, 9);

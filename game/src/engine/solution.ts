import { useEffect, useState } from 'react';
import type { CaseData, Solution } from './types';

const cache = new Map<string, Solution>();

/** Loads a case's solution chunk (only screens after the accusation use it). */
export async function getSolution(c: CaseData): Promise<Solution> {
  const hit = cache.get(c.id);
  if (hit) return hit;
  const s = await c.loadSolution();
  cache.set(c.id, s);
  return s;
}

export function useSolution(c: CaseData, enabled = true): Solution | null {
  const [s, setS] = useState<Solution | null>(cache.get(c.id) ?? null);
  useEffect(() => {
    if (!enabled || s) return;
    let live = true;
    getSolution(c).then((x) => live && setS(x));
    return () => {
      live = false;
    };
  }, [c, enabled, s]);
  return s;
}

import { useEffect, useState } from 'react';
import { go, useRoute } from './engine/router';
import { caseStatus, useStore } from './engine/store';
import { CASES } from './cases';
import type { CaseData } from './engine/types';
import Home from './screens/Home';
import Story from './screens/Story';
import Investigation from './screens/Investigation';
import Verdict from './screens/Verdict';

const loaded = new Map<string, CaseData>();

/** Loads a case's data on demand (each case is its own chunk). */
function useCase(id: string | null) {
  const [data, setData] = useState<CaseData | null>(id ? loaded.get(id) ?? null : null);
  useEffect(() => {
    if (!id) {
      setData(null);
      return;
    }
    const hit = loaded.get(id);
    if (hit) {
      setData(hit);
      return;
    }
    const entry = CASES.find((c) => c.id === id);
    if (!entry?.load) {
      setData(null);
      return;
    }
    let live = true;
    entry.load().then((d) => {
      loaded.set(id, d);
      if (live) setData(d);
    });
    return () => {
      live = false;
    };
  }, [id]);
  return data;
}

export default function App() {
  const route = useRoute();
  const { data } = useStore();
  const caseId = route.name === 'home' ? null : route.caseId;
  const c = useCase(caseId);

  // A locked or unknown case sends the player back to the case list.
  useEffect(() => {
    if (!caseId) return;
    const st = caseStatus(data, caseId);
    if (st === 'locked' || st === 'soon') go({ name: 'home' }, true);
  }, [caseId, data]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name]);

  if (route.name === 'home') return <Home />;
  if (!c) return <div className="loading-screen"><span className="loader" /></div>;
  if (route.name === 'story') return <Story c={c} />;
  if (route.name === 'verdict') return <Verdict c={c} />;
  return <Investigation c={c} tab={route.tab} />;
}

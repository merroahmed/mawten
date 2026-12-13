import { useSyncExternalStore } from 'react';

// Tiny hash router: #/ · #/case/<id>/story · #/case/<id>/file · /cards · /board · /suspects · /verdict
// Hash routes keep the browser's back button working and need no server rewrites.

export type Tab = 'file' | 'cards' | 'board' | 'suspects' | 'timeline' | 'questions' | 'library' | 'finale';

export type Route =
  | { name: 'home' }
  | { name: 'story'; caseId: string }
  | { name: 'case'; caseId: string; tab: Tab }
  | { name: 'verdict'; caseId: string };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'case' && parts[1]) {
    const caseId = decodeURIComponent(parts[1]);
    const sub = parts[2];
    if (sub === 'story') return { name: 'story', caseId };
    if (sub === 'verdict') return { name: 'verdict', caseId };
    if (sub === 'cards' || sub === 'board' || sub === 'suspects' || sub === 'timeline' || sub === 'questions' || sub === 'library' || sub === 'finale') return { name: 'case', caseId, tab: sub };
    return { name: 'case', caseId, tab: 'file' };
  }
  return { name: 'home' };
}

export function href(r: Route): string {
  switch (r.name) {
    case 'home':
      return '#/';
    case 'story':
      return `#/case/${r.caseId}/story`;
    case 'verdict':
      return `#/case/${r.caseId}/verdict`;
    case 'case':
      return `#/case/${r.caseId}/${r.tab}`;
  }
}

export function go(r: Route, replace = false) {
  const h = href(r);
  if (replace) history.replaceState(null, '', h);
  else history.pushState(null, '', h);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  return parse(hash);
}

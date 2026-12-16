import { useEffect, useState } from 'react';
import { useApp } from '../lib/app';

export interface GuideText {
  idea: string;
  points: string[];
  terms: [string, string][];
  examples: string[];
  summary: string;
}
export interface Guide {
  ar: GuideText;
  en: GuideText;
  channel: string;
}

const TABS = [
  { key: 'idea', icon: '💡', en: 'Main idea', ar: 'الفكرة' },
  { key: 'points', icon: '📌', en: 'Key points', ar: 'أهم النقاط' },
  { key: 'terms', icon: '📖', en: 'Terms', ar: 'المصطلحات' },
  { key: 'examples', icon: '🧪', en: 'Examples', ar: 'أمثلة' },
  { key: 'summary', icon: '✅', en: 'Summary', ar: 'الملخص' },
] as const;
type Tab = (typeof TABS)[number]['key'];

/** Code examples get a code box; everyday examples stay in the reading font. */
const isCode = (s: string) => /[{}();]|\b(def|const|let|function|print|void|for|if)\b/.test(s);

/** The explanation beside a lesson video: the idea, key points, terms, examples and a summary, one tab each. */
export default function LessonGuide({ title, guide, fallback }: { title: string; guide: Guide | null; fallback?: string }) {
  const { L, lang } = useApp();
  const [tab, setTab] = useState<Tab>('idea');
  useEffect(() => setTab('idea'), [title]); // a new lesson starts at its main idea

  if (!guide) {
    return (
      <section className="guide glass" aria-label={L('Lesson explanation', 'شرح الدرس')}>
        <span className="eyebrow">{L('Lesson explanation', 'شرح الدرس')}</span>
        <h2>{title}</h2>
        {fallback ? <div className="guide-body lesson-text">{fallback}</div> : <p className="muted">{L('The written explanation for this lesson will be added soon.', 'الشرح المكتوب للدرس ده هيتضاف قريب.')}</p>}
      </section>
    );
  }

  const g = lang === 'ar' ? guide.ar : guide.en;
  const i = TABS.findIndex((x) => x.key === tab);
  const go = (d: number) => setTab(TABS[(i + d + TABS.length) % TABS.length].key);

  return (
    <section className="guide glass" aria-label={L('Lesson explanation', 'شرح الدرس')}>
      <span className="eyebrow">{L('Lesson explanation', 'شرح الدرس')}</span>
      <h2>{title}</h2>
      <div className="guide-tabs" role="tablist" aria-label={L('Parts of the explanation', 'أجزاء الشرح')}>
        {TABS.map((x) => (
          <button key={x.key} role="tab" aria-selected={tab === x.key} className={tab === x.key ? 'on' : ''} onClick={() => setTab(x.key)}>
            <span aria-hidden>{x.icon}</span> {L(x.en, x.ar)}
          </button>
        ))}
      </div>

      <div className="guide-body" role="tabpanel" key={tab}>
        {tab === 'idea' && <p className="guide-idea">{g.idea}</p>}
        {tab === 'points' && (
          <ol className="guide-points">
            {g.points.map((p) => <li key={p}>{p}</li>)}
          </ol>
        )}
        {tab === 'terms' && (
          <dl className="guide-terms">
            {g.terms.map(([term, meaning]) => (
              <div key={term}>
                <dt dir="ltr">{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        )}
        {tab === 'examples' && (
          <div className="guide-examples">
            {g.examples.map((ex, n) => (
              <div key={n} className="guide-ex">
                <small>{L('Example', 'مثال')} {n + 1}</small>
                {isCode(ex) ? <pre dir="ltr">{ex}</pre> : <p dir="auto">{ex}</p>}
              </div>
            ))}
          </div>
        )}
        {tab === 'summary' && (
          <div className="guide-summary">
            <span aria-hidden>🎯</span>
            <p>{g.summary}</p>
          </div>
        )}
      </div>

      <div className="guide-foot">
        <button className="btn ghost sm" onClick={() => go(-1)} disabled={i === 0}>{L('‹ Previous', 'السابق ›')}</button>
        <span className="guide-dots" aria-hidden>{TABS.map((x) => <i key={x.key} className={x.key === tab ? 'on' : ''} />)}</span>
        <button className="btn ghost sm" onClick={() => go(1)} disabled={i === TABS.length - 1}>{L('Next ›', '‹ التالي')}</button>
      </div>
    </section>
  );
}

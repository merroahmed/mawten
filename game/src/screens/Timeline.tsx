import { useEffect, useRef, useState } from 'react';
import type { CaseData } from '../engine/types';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { timelineRatio } from '../engine/scoring';
import { Icon } from '../ui/Controls';

/** Same shuffle every time for a case, so the starting order never gives the answer away. */
function shuffled(ids: string[], seed: string): string[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The events of the case, out of order. The player drags them (or uses the arrows)
 * into the order they happened; checking reveals which ones are in the right place.
 */
export default function Timeline({ c }: { c: CaseData }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const events = c.timeline!;
  const [order, setOrder] = useState<string[]>(() => {
    const saved = p.timeline?.filter((id) => events.some((e) => e.id === id));
    return saved?.length === events.length ? saved : shuffled(events.map((e) => e.id), c.id);
  });
  const [checked, setChecked] = useState<Set<string> | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);

  // Save the order as it changes.
  useEffect(() => {
    const id = setTimeout(() => update(c.id, (x) => ({ ...x, timeline: order })), 250);
    return () => clearTimeout(id);
  }, [order, c.id, update]);

  const move = (id: string, to: number) => {
    setOrder((o) => {
      const from = o.indexOf(id);
      if (from === to || to < 0 || to >= o.length) return o;
      const n = [...o];
      n.splice(from, 1);
      n.splice(to, 0, id);
      return n;
    });
    setChecked(null);
  };

  const down = (e: React.PointerEvent, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    sfx.paper();
    setDrag(id);
    const el = list.current!;
    const moveAt = (ev: PointerEvent) => {
      const rows = [...el.querySelectorAll<HTMLElement>('[data-ev]')];
      let to = rows.length - 1;
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i].getBoundingClientRect();
        if (ev.clientY < r.top + r.height / 2) {
          to = i;
          break;
        }
      }
      const cur = rows.findIndex((r) => r.dataset.ev === id);
      if (to > cur && ev.clientY < rows[to].getBoundingClientRect().top + rows[to].offsetHeight / 2) to--;
      if (to !== cur) move(id, Math.max(0, to));
      // Scroll the page when dragging near the edges.
      if (ev.clientY < 80) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 80) window.scrollBy(0, 12);
    };
    const up = () => {
      setDrag(null);
      sfx.pin();
      window.removeEventListener('pointermove', moveAt);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', moveAt);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const check = () => {
    const right = new Set(order.filter((id, i) => events[i].id === id));
    setChecked(right);
    update(c.id, (x) => ({ ...x, timeline: order, timelineChecks: (x.timelineChecks ?? 0) + 1 }));
    if (right.size === events.length) sfx.success();
    else sfx.stamp();
  };

  const ratio = timelineRatio(c, { ...p, timeline: order });
  const all = checked?.size === events.length;

  return (
    <div className="timeline-page">
      <header className="section-head">
        <p className="eyebrow">{L('Reconstruct the evening', 'أعد بناء الأحداث')}</p>
        <h2>{L('Investigation timeline', 'خط الأحداث')}</h2>
        <p className="muted">
          {L(
            'These events are out of order and their times are hidden. Find each time in the file (the source is under every card), then drag the cards into the order they happened — earliest at the top.',
            'هذه الأحداث مبعثرة وتوقيتاتها مخفية. ابحث عن توقيت كل حدث في الملف (المصدر مكتوب أسفل كل بطاقة)، ثم اسحب البطاقات لترتيبها كما وقعت — الأقدم في الأعلى.',
          )}
        </p>
      </header>

      <div className="tl-bar">
        <div className="tl-meter" aria-label={L('Order', 'الترتيب')}>
          <span style={{ width: `${ratio * 100}%` }} />
        </div>
        <button className="btn gold sm" onClick={check}>
          <Icon name="check" size={16} /> {L('Check my order', 'تحقّق من ترتيبي')}
        </button>
      </div>
      {checked && (
        <p className={`tl-result ${all ? 'ok' : ''}`} role="status">
          {all
            ? L('Every event is in its place. The evening is reconstructed.', 'كل حدث في مكانه. اكتمل بناء الأحداث.')
            : L(`${checked.size} of ${events.length} events are in the right place. Their times are now shown.`, `${checked.size} من ${events.length} أحداث في مكانها الصحيح. ظهرت توقيتاتها الآن.`)}
        </p>
      )}

      <ol className="tl-list" ref={list}>
        {order.map((id, i) => {
          const ev = events.find((e) => e.id === id)!;
          const ok = checked?.has(id);
          return (
            <li key={id} data-ev={id} className={`tl-item ${drag === id ? 'dragging' : ''} ${ok ? 'ok' : checked ? 'off' : ''}`}>
              <span className="tl-handle" onPointerDown={(e) => down(e, id)} aria-hidden>
                <i /><i /><i />
              </span>
              <span className="tl-num">{i + 1}</span>
              <span className="tl-time" dir="ltr">{ok ? ev.time : '— : —'}</span>
              <span className="tl-text">
                <b>{t(ev.text)}</b>
                <small>
                  {ev.kind && <em className={`tl-kind ${ev.kind}`}>{ev.kind === 'record' ? L('Recorded', 'مؤكد بالتسجيل') : ev.kind === 'witness' ? L('Witness', 'شهادة') : L('Observation', 'ملاحظة')}</em>}
                  {t(ev.source)}
                </small>
              </span>
              <span className="tl-arrows">
                <button className="icon-btn sm" onClick={() => { sfx.click(); move(id, i - 1); }} disabled={i === 0} aria-label={L('Move earlier', 'حرّكه للأقدم')}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 15l6-6 6 6" /></svg>
                </button>
                <button className="icon-btn sm" onClick={() => { sfx.click(); move(id, i + 1); }} disabled={i === order.length - 1} aria-label={L('Move later', 'حرّكه للأحدث')}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

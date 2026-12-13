import { useEffect, useRef, useState } from 'react';
import type { CaseData } from '../engine/types';
import { docOpen, uid, useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon, Modal } from './Controls';
import { useCropURL } from './Pic';
import { PAPER } from '../assets';
import DocPage from './DocPage';

const MIN = 0.6;
const MAX = 2.6;

/** Opens one document on its own: read, zoom, pan, move to the next, pin to the board. */
export default function DocViewer({ c, id, onClose, onNavigate }: { c: CaseData; id: string; onClose: () => void; onNavigate: (id: string) => void }) {
  const { L, t, update, progress } = useStore();
  // Sealed documents that have not been requested are left out of the pile.
  const docs = c.documents.filter((d) => d.id === id || docOpen(d, progress(c.id)));
  const doc = docs.find((d) => d.id === id)!;
  const i = docs.indexOf(doc);
  const [zoom, setZoom] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const paper = useCropURL(PAPER.blankSilhouette);
  const pinned = progress(c.id).board.items.some((x) => x.ref === `doc:${id}`);

  useEffect(() => {
    update(c.id, (p) => (p.opened.includes(id) ? p : { ...p, opened: [...p.opened, id] }));
    scroller.current?.scrollTo({ top: 0 });
  }, [c.id, id, update]);

  // Ctrl/⌘ + wheel and two-finger pinch zoom the paper.
  useEffect(() => {
    const el = scroller.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom((z) => clamp(z * (e.deltaY < 0 ? 1.1 : 0.9)));
    };
    const pts = new Map<number, { x: number; y: number }>();
    let base = 0;
    let z0 = 1;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        base = Math.hypot(a.x - b.x, a.y - b.y);
        setZoom((z) => ((z0 = z), z));
      }
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && base) {
        const [a, b] = [...pts.values()];
        setZoom(clamp((z0 * Math.hypot(a.x - b.x, a.y - b.y)) / base));
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) base = 0;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  // Drag to pan when zoomed in with a mouse.
  const drag = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);

  const goTo = (j: number) => {
    const d = docs[j];
    if (!d) return;
    sfx.page();
    onNavigate(d.id);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') setZoom((z) => clamp(z + 0.15));
      else if (e.key === '-') setZoom((z) => clamp(z - 0.15));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const pin = () => {
    sfx.pin();
    update(c.id, (p) =>
      p.board.items.some((x) => x.ref === `doc:${id}`)
        ? p
        : {
            ...p,
            board: {
              ...p.board,
              items: [...p.board.items, { id: uid(), ref: `doc:${id}`, x: 120 + Math.random() * 500, y: 120 + Math.random() * 300, rot: Math.random() * 6 - 3 }],
            },
          },
    );
  };

  return (
    <Modal onClose={() => (sfx.paper(), onClose())} className="viewer" label={t(doc.title)}>
      <div className="viewer-bar">
        <div className="viewer-title">
          <span className="viewer-no">{doc.number}</span>
          <b>{t(doc.title)}</b>
        </div>
        <div className="viewer-tools">
          <button className="icon-btn" onClick={() => setZoom((z) => clamp(z - 0.15))} aria-label={L('Zoom out', 'تصغير')}><Icon name="minus" /></button>
          <span className="zoom-val">{Math.round(zoom * 100)}%</span>
          <button className="icon-btn" onClick={() => setZoom((z) => clamp(z + 0.15))} aria-label={L('Zoom in', 'تكبير')}><Icon name="plus" /></button>
          <button className="icon-btn" onClick={() => setZoom(1)} aria-label={L('Fit', 'الحجم الأصلي')}><Icon name="fit" /></button>
          <button className={`btn ghost sm ${pinned ? 'done' : ''}`} onClick={pin} disabled={pinned}>
            <Icon name={pinned ? 'check' : 'pin'} size={16} /> {pinned ? L('On the board', 'على السبورة') : L('Pin to board', 'ثبّت على السبورة')}
          </button>
          <button className="icon-btn" onClick={() => (sfx.paper(), onClose())} aria-label={L('Close', 'إغلاق')}><Icon name="close" /></button>
        </div>
      </div>

      <div
        className={`viewer-scroll ${zoom > 1 ? 'pannable' : ''}`}
        ref={scroller}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || zoom <= 1 || e.button !== 0) return;
          const el = scroller.current!;
          drag.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const el = scroller.current!;
          el.scrollLeft = d.sl - (e.clientX - d.x);
          el.scrollTop = d.st - (e.clientY - d.y);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        <div className="viewer-paper" key={id} style={{ zoom, ...(paper ? { borderImageSource: `url(${paper})` } : {}) }}>
          <DocPage doc={doc} agency={c.agency} c={c} />
        </div>
      </div>

      <div className="viewer-nav">
        <button className="btn ghost sm" onClick={() => goTo(i - 1)} disabled={i === 0}>
          <Icon name="prev" size={16} /> {L('Previous', 'السابق')}
        </button>
        <span className="muted small">{i + 1} / {docs.length}</span>
        <button className="btn ghost sm" onClick={() => goTo(i + 1)} disabled={i === docs.length - 1}>
          {L('Next', 'التالي')} <Icon name="next" size={16} />
        </button>
      </div>
    </Modal>
  );
}

const clamp = (z: number) => Math.min(MAX, Math.max(MIN, Math.round(z * 100) / 100));

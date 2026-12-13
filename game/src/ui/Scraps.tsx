import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CaseData } from '../engine/types';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';

/** Torn pieces of a note: drag them (or tap a piece, then a gap) back into order. */
export default function Scraps({ c }: { c: CaseData }) {
  const { L, t, progress, update } = useStore();
  const spec = c.puzzles!.scraps!;
  const p = progress(c.id);
  const done = !!p.puzzles?.scraps?.done;
  const ids = spec.pieces.map((x) => x.id);
  // A fixed shuffle, never the right order.
  const start = [ids[2], ids[0], ids[1]].filter(Boolean).concat(ids.slice(3));
  const [slots, setSlots] = useState<(string | null)[]>(() => (done ? ids : ids.map(() => null)));
  const [held, setHeld] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [wrong, setWrong] = useState(false);
  const moved = useRef(false);
  const from = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (done) setSlots(ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const tray = start.filter((id) => !slots.includes(id));
  const piece = (id: string) => spec.pieces.find((x) => x.id === id)!;

  const place = (id: string, slot: number) => {
    sfx.paper();
    setWrong(false);
    setSlots((s) => {
      const n = s.map((x) => (x === id ? null : x));
      n[slot] = id;
      return n;
    });
    setHeld(null);
  };
  const lift = (slot: number) => {
    if (done) return;
    const id = slots[slot];
    if (held) return place(held, slot);
    if (!id) return;
    sfx.click();
    setSlots((s) => s.map((x, i) => (i === slot ? null : x)));
  };

  const down = (e: React.PointerEvent, id: string) => {
    if (done) return;
    e.stopPropagation();
    moved.current = false;
    from.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ id, x: e.clientX, y: e.clientY });
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    // A press only becomes a drag once the pointer really travels.
    if (!moved.current && Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) < 6) return;
    moved.current = true;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => {
    if (!drag) return;
    const id = drag.id;
    setDrag(null);
    if (!moved.current) {
      sfx.click();
      setHeld(held === id ? null : id);
      return;
    }
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.slot !== undefined) as HTMLElement | undefined;
    if (el) place(id, Number(el.dataset.slot));
  };

  const check = () => {
    const ok = slots.every((x, i) => x === ids[i]);
    if (ok) {
      sfx.unlock();
      update(c.id, (x) => ({ ...x, puzzles: { ...x.puzzles, scraps: { done: true, tries: x.puzzles?.scraps?.tries ?? 0 } } }));
    } else {
      sfx.wrong();
      setWrong(true);
      update(c.id, (x) => ({ ...x, puzzles: { ...x.puzzles, scraps: { done: false, tries: (x.puzzles?.scraps?.tries ?? 0) + 1 } } }));
    }
  };
  const full = slots.every(Boolean);

  return (
    <div className={`scraps ${done ? 'done' : ''} ${wrong ? 'wrong' : ''}`} onPointerMove={move} onPointerUp={up}>
      <div className="scraps-sheet" aria-label={L('The note', 'الورقة')}>
        {slots.map((id, i) => (
          <button key={i} data-slot={i} className={`scrap-slot ${id ? 'filled' : ''} ${held && !id ? 'drop' : ''}`} onClick={() => lift(i)} aria-label={L(`Line ${i + 1}`, `السطر ${i + 1}`)}>
            {id ? <span className={`scrap s${ids.indexOf(id)}`}>{t(piece(id).text)}</span> : <span className="scrap-gap">{i + 1}</span>}
          </button>
        ))}
      </div>
      {!done && (
        <>
          <div className="scraps-tray" aria-label={L('Torn pieces', 'القطع الممزقة')}>
            {tray.map((id) => (
              <span
                key={id}
                role="button"
                tabIndex={0}
                className={`scrap s${ids.indexOf(id)} ${held === id ? 'held' : ''} ${drag?.id === id ? 'lifted' : ''}`}
                onPointerDown={(e) => down(e, id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHeld(held === id ? null : id); } }}
              >
                {t(piece(id).text)}
              </span>
            ))}
            {!tray.length && <span className="muted small">{L('All pieces are on the sheet.', 'كل القطع على الورقة.')}</span>}
          </div>
          <p className="muted small">{L('Drag each piece into a gap — or tap a piece, then a gap. Tap a placed piece to take it back.', 'اسحب كل قطعة إلى فراغ — أو انقر القطعة ثم الفراغ. انقر قطعة موضوعة لتعيدها.')}</p>
          <div className="row">
            <button className="btn gold sm" disabled={!full} onClick={check}>{L('Check the order', 'تحقّق من الترتيب')}</button>
            {wrong && <span className="warn small" role="status">{L('The sentence does not read right yet.', 'الجملة لا تُقرأ صحيحة بعد.')}</span>}
          </div>
        </>
      )}
      {done && (
        <p className="scraps-hint" role="status">
          <b>{L('Hint unlocked', 'تلميح جديد')}:</b> {t(spec.hint)}
        </p>
      )}
      {drag && moved.current &&
        createPortal(
          <span className={`scrap ghost s${ids.indexOf(drag.id)}`} style={{ left: drag.x, top: drag.y }} aria-hidden>
            {t(piece(drag.id).text)}
          </span>,
          document.body,
        )}
    </div>
  );
}

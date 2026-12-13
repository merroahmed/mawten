import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { BoardItem, BoardLink, BoardSource, BoardState, CaseData } from '../engine/types';
import { docOpen, emptyBoard, uid, useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon, Modal, type IconName } from '../ui/Controls';
import { PicView } from '../ui/Pic';

const W = 3200;
const H = 2000;
const ZMIN = 0.3;
const ZMAX = 2;

/** A board entry: a source from the case, a document (doc:<id>) or a note. */
interface Resolved {
  kind: BoardSource['kind'] | 'note';
  src?: BoardSource;
  docId?: string;
}

const widthOf = (k: Resolved['kind']) => (k === 'event' ? 190 : k === 'note' ? 180 : k === 'doc' ? 150 : 156);

type Drag =
  | { mode: 'pan'; sx: number; sy: number; vx: number; vy: number; moved: boolean }
  | { mode: 'item'; id: string; sx: number; sy: number; ix: number; iy: number; moved: boolean }
  | { mode: 'string'; from: string; x: number; y: number }
  | { mode: 'pinch'; d0: number; z0: number; cx: number; cy: number; vx: number; vy: number };

export default function Board({ c, onOpenDoc }: { c: CaseData; onOpenDoc: (id: string) => void }) {
  const { L, t, progress, update } = useStore();
  const [b, setB] = useState<BoardState>(() => progress(c.id).board ?? emptyBoard());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [pending, setPending] = useState<string | null>(null); // pin tapped, waiting for a second item
  const [selLink, setSelLink] = useState<string | null>(null);
  const [trayOpen, setTrayOpen] = useState(true);
  const [ghost, setGhost] = useState<{ ref: string; x: number; y: number } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const vp = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;

  // Save (debounced) so the board survives leaving and coming back.
  useEffect(() => {
    const id = setTimeout(() => update(c.id, (p) => ({ ...p, board: b })), 300);
    return () => clearTimeout(id);
  }, [b, c.id, update]);

  // Pick up changes made elsewhere (e.g. "Pin to board" in the document viewer).
  const stored = progress(c.id).board;
  useEffect(() => {
    setB((cur) => {
      const missing = stored.items.filter((x) => !cur.items.some((y) => y.id === x.id));
      return missing.length ? { ...cur, items: [...cur.items, ...missing] } : cur;
    });
  }, [stored.items]);

  const resolve = useCallback(
    (it: BoardItem): Resolved => {
      if (!it.ref) return { kind: 'note' };
      if (it.ref.startsWith('doc:')) return { kind: 'doc', docId: it.ref.slice(4) };
      const src = c.board.find((s) => s.id === it.ref);
      return { kind: src?.kind ?? 'evidence', src };
    },
    [c.board],
  );

  const toWorld = useCallback(
    (sx: number, sy: number) => {
      const r = vp.current!.getBoundingClientRect();
      return { x: (sx - r.left - b.view.x) / b.view.z, y: (sy - r.top - b.view.y) / b.view.z };
    },
    [b.view],
  );

  const center = () => {
    const r = vp.current!.getBoundingClientRect();
    return toWorld(r.left + r.width / 2, r.top + r.height / 2);
  };

  const addItem = (ref: string | undefined, at?: { x: number; y: number }, note?: string) => {
    const p = at ?? center();
    const jitter = at ? 0 : 1;
    const item: BoardItem = {
      id: uid(),
      ref,
      note,
      x: Math.round(p.x - 75 + (Math.random() - 0.5) * 120 * jitter),
      y: Math.round(p.y - 60 + (Math.random() - 0.5) * 80 * jitter),
      rot: Math.round((Math.random() * 6 - 3) * 10) / 10,
    };
    sfx.pin();
    setB((x) => ({ ...x, items: [...x.items, item] }));
    return item.id;
  };

  const link = (a: string, bId: string) => {
    if (a === bId) return;
    setB((x) =>
      x.links.some((l) => (l.a === a && l.b === bId) || (l.a === bId && l.b === a))
        ? x
        : { ...x, links: [...x.links, { id: uid(), a, b: bId }] },
    );
    sfx.string();
  };

  const removeItem = (id: string) => {
    sfx.paper();
    setB((x) => ({ ...x, items: x.items.filter((i) => i.id !== id), links: x.links.filter((l) => l.a !== id && l.b !== id) }));
  };

  const cut = (id: string) => {
    sfx.click();
    setSelLink(null);
    setB((x) => ({ ...x, links: x.links.filter((l) => l.id !== id) }));
  };

  // ── Pointer handling ───────────────────────────────────────
  const onViewportDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      const r = vp.current!.getBoundingClientRect();
      setDrag({ mode: 'pinch', d0: Math.hypot(p1.x - p2.x, p1.y - p2.y), z0: b.view.z, cx: (p1.x + p2.x) / 2 - r.left, cy: (p1.y + p2.y) / 2 - r.top, vx: b.view.x, vy: b.view.y });
      return;
    }
    if ((e.target as HTMLElement).closest('[data-item], .board-ui, .link-cut')) return;
    setSelLink(null);
    setPending(null);
    setDrag({ mode: 'pan', sx: e.clientX, sy: e.clientY, vx: b.view.x, vy: b.view.y, moved: false });
  };

  const startItem = (e: React.PointerEvent, it: BoardItem) => {
    if ((e.target as HTMLElement).closest('button, textarea, .pin')) return;
    e.stopPropagation();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // bring to front
    setB((x) => ({ ...x, items: [...x.items.filter((i) => i.id !== it.id), it] }));
    setDrag({ mode: 'item', id: it.id, sx: e.clientX, sy: e.clientY, ix: it.x, iy: it.y, moved: false });
  };

  const startString = (e: React.PointerEvent, it: BoardItem) => {
    e.stopPropagation();
    e.preventDefault();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const w = toWorld(e.clientX, e.clientY);
    setDrag({ mode: 'string', from: it.id, x: w.x, y: w.y });
  };

  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => {
      if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const d = dragRef.current;
      if (!d) return;
      if (d.mode === 'pan') {
        const dx = e.clientX - d.sx;
        const dy = e.clientY - d.sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
        setB((x) => ({ ...x, view: { ...x.view, x: d.vx + dx, y: d.vy + dy } }));
      } else if (d.mode === 'item') {
        const z = b.view.z;
        const dx = (e.clientX - d.sx) / z;
        const dy = (e.clientY - d.sy) / z;
        if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
        setB((x) => ({ ...x, items: x.items.map((i) => (i.id === d.id ? { ...i, x: clampN(d.ix + dx, -40, W - 120), y: clampN(d.iy + dy, -20, H - 80) } : i)) }));
      } else if (d.mode === 'string') {
        const w = toWorld(e.clientX, e.clientY);
        setDrag({ ...d, x: w.x, y: w.y });
      } else if (d.mode === 'pinch' && pointers.current.size >= 2) {
        const [p1, p2] = [...pointers.current.values()];
        const z = clampN((d.z0 * Math.hypot(p1.x - p2.x, p1.y - p2.y)) / d.d0, ZMIN, ZMAX);
        setB((x) => ({ ...x, view: { z, x: d.cx - ((d.cx - d.vx) * z) / d.z0, y: d.cy - ((d.cy - d.vy) * z) / d.z0 } }));
      }
    };
    const up = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      const d = dragRef.current;
      if (d?.mode === 'string') {
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-item]') as HTMLElement | null;
        const target = el?.dataset.item;
        if (target && target !== d.from) link(d.from, target);
        else if (!target) setPending(d.from); // a tap on a pin: wait for the second item
      }
      if (d?.mode === 'item' && d.moved) sfx.pin();
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.mode, b.view.z]);

  // Wheel zooms around the cursor.
  useEffect(() => {
    const el = vp.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const sx = e.clientX - r.left;
      const sy = e.clientY - r.top;
      setB((x) => {
        const z = clampN(x.view.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), ZMIN, ZMAX);
        return { ...x, view: { z, x: sx - ((sx - x.view.x) * z) / x.view.z, y: sy - ((sy - x.view.y) * z) / x.view.z } };
      });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const zoomBy = (f: number) => {
    const r = vp.current!.getBoundingClientRect();
    const sx = r.width / 2;
    const sy = r.height / 2;
    setB((x) => {
      const z = clampN(x.view.z * f, ZMIN, ZMAX);
      return { ...x, view: { z, x: sx - ((sx - x.view.x) * z) / x.view.z, y: sy - ((sy - x.view.y) * z) / x.view.z } };
    });
  };

  const fit = () => {
    const r = vp.current!.getBoundingClientRect();
    if (!b.items.length) return setB((x) => ({ ...x, view: { x: 0, y: 0, z: 0.8 } }));
    const xs = b.items.map((i) => i.x);
    const ys = b.items.map((i) => i.y);
    const minX = Math.min(...xs) - 60;
    const minY = Math.min(...ys) - 60;
    const maxX = Math.max(...xs) + 260;
    const maxY = Math.max(...ys) + 260;
    const z = clampN(Math.min(r.width / (maxX - minX), r.height / (maxY - minY)), ZMIN, 1.2);
    setB((x) => ({ ...x, view: { z, x: (r.width - (maxX - minX) * z) / 2 - minX * z, y: (r.height - (maxY - minY) * z) / 2 - minY * z } }));
  };

  // Pin positions for the strings.
  const pinOf = useCallback(
    (id: string) => {
      const it = b.items.find((i) => i.id === id);
      if (!it) return null;
      return { x: it.x + widthOf(resolve(it).kind) / 2, y: it.y + 10 };
    },
    [b.items, resolve],
  );

  const onBoard = useMemo(() => new Set(b.items.map((i) => i.ref).filter(Boolean)), [b.items]);

  const itemClick = (it: BoardItem) => {
    if (pending && pending !== it.id) {
      link(pending, it.id);
      setPending(null);
    }
  };

  const quickStart = () => {
    const people = c.board.filter((s) => s.kind === 'person');
    const base = center();
    const row = people.map((s, i) => ({ id: uid(), ref: s.id, x: Math.round(base.x - (people.length * 190) / 2 + i * 190), y: Math.round(base.y - 120 + (i % 2) * 30), rot: (i % 2 ? 2 : -2) }));
    sfx.pin();
    setB((x) => ({ ...x, items: [...x.items, ...row.filter((r) => !x.items.some((i) => i.ref === r.ref))] }));
  };

  // ── Tray drag & drop (works with mouse and touch) ──────────
  const trayDown = (e: React.PointerEvent, ref: string) => {
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true;
      if (moved) setGhost({ ref, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setGhost(null);
      const r = vp.current!.getBoundingClientRect();
      const inside = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
      if (!moved) addItem(ref);
      else if (inside) {
        const w = toWorld(ev.clientX, ev.clientY);
        addItem(ref, { x: w.x, y: w.y });
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const groups: { kind: BoardSource['kind'] | 'doc'; label: string; icon: IconName }[] = [
    { kind: 'person', label: L('People', 'الأشخاص'), icon: 'suspects' },
    { kind: 'evidence', label: L('Evidence', 'الأدلة'), icon: 'search' },
    { kind: 'event', label: L('Timeline', 'الأحداث والتوقيتات'), icon: 'clock' },
    { kind: 'doc', label: L('Documents', 'المستندات'), icon: 'file' },
  ];

  const ghostSrc = ghost && (ghost.ref.startsWith('doc:') ? null : c.board.find((s) => s.id === ghost.ref));
  const ghostDoc = ghost?.ref.startsWith('doc:') ? c.documents.find((d) => `doc:${d.id}` === ghost.ref) : null;

  return (
    <div className={`board-page ${trayOpen ? 'tray-open' : ''}`}>
      <aside className="tray" aria-label={L('Items to pin', 'عناصر للتثبيت')}>
        <div className="tray-head">
          <b>{L('Evidence box', 'صندوق الأدلة')}</b>
          <span className="muted small">{L('Drag onto the board, or tap to add', 'اسحب إلى السبورة، أو انقر للإضافة')}</span>
        </div>
        <div className="tray-scroll">
          {groups.map((g) => (
            <section key={g.kind} className="tray-group">
              <h4><Icon name={g.icon} size={16} /> {g.label}</h4>
              <div className={`tray-items k-${g.kind}`}>
                {g.kind === 'doc'
                  ? c.documents.filter((d) => docOpen(d, progress(c.id))).map((d) => {
                      const ref = `doc:${d.id}`;
                      return (
                        <button key={ref} className={`tray-item doc ${onBoard.has(ref) ? 'used' : ''}`} onPointerDown={(e) => trayDown(e, ref)} onKeyDown={(e) => e.key === 'Enter' && addItem(ref)}>
                          <span className="tray-no">{d.number}</span>
                          <span>{t(d.title)}</span>
                        </button>
                      );
                    })
                  : c.board
                      .filter((s) => s.kind === g.kind)
                      .map((s) => (
                        <button key={s.id} className={`tray-item ${s.kind} ${onBoard.has(s.id) ? 'used' : ''}`} onPointerDown={(e) => trayDown(e, s.id)} onKeyDown={(e) => e.key === 'Enter' && addItem(s.id)}>
                          {s.kind === 'event' ? (
                            <span className="tray-time">{s.time}</span>
                          ) : s.pic ? (
                            <PicView pic={s.pic} fit="cover" focus="50% 25%" className="tray-pic" />
                          ) : (
                            <span className="tray-icon"><Icon name={(s.icon ?? 'note') as IconName} size={22} /></span>
                          )}
                          <span>{t(s.label)}</span>
                        </button>
                      ))}
              </div>
            </section>
          ))}
        </div>
      </aside>

      <div className="board-wrap">
        <div className="board-ui board-toolbar">
          <button className="btn ghost sm" onClick={() => setTrayOpen((o) => !o)} aria-expanded={trayOpen}>
            <Icon name="folder" size={16} /> {trayOpen ? L('Hide box', 'إخفاء الصندوق') : L('Evidence box', 'صندوق الأدلة')}
          </button>
          <button className="btn gold sm" onClick={() => addItem(undefined, undefined, '')}>
            <Icon name="note" size={16} /> {L('Add a note', 'أضف ملاحظة')}
          </button>
          <span className="spacer" />
          <button className="icon-btn" onClick={() => zoomBy(1 / 1.2)} aria-label={L('Zoom out', 'تصغير')}><Icon name="minus" /></button>
          <span className="zoom-val">{Math.round(b.view.z * 100)}%</span>
          <button className="icon-btn" onClick={() => zoomBy(1.2)} aria-label={L('Zoom in', 'تكبير')}><Icon name="plus" /></button>
          <button className="icon-btn" onClick={fit} aria-label={L('Show everything', 'عرض الكل')}><Icon name="fit" /></button>
          <button className="icon-btn" onClick={() => setConfirmClear(true)} aria-label={L('Clear the board', 'مسح السبورة')} disabled={!b.items.length}><Icon name="trash" /></button>
        </div>

        <div
          className={`viewport ${drag?.mode === 'pan' ? 'panning' : ''} ${pending ? 'linking' : ''}`}
          ref={vp}
          onPointerDown={onViewportDown}
          dir="ltr"
        >
          <div className="world" style={{ width: W, height: H, transform: `translate(${b.view.x}px, ${b.view.y}px) scale(${b.view.z})` }}>
            <div className="cork" />
            <svg className="strings" width={W} height={H}>
              {b.links.map((l) => (
                <StringLine key={l.id} l={l} a={pinOf(l.a)} b={pinOf(l.b)} selected={selLink === l.id} onSelect={() => setSelLink(selLink === l.id ? null : l.id)} />
              ))}
              {drag?.mode === 'string' && pinOf(drag.from) && <path className="string live" d={sag(pinOf(drag.from)!, { x: drag.x, y: drag.y })} />}
            </svg>

            {b.items.map((it) => (
              <BoardCard
                key={it.id}
                c={c}
                it={it}
                r={resolve(it)}
                dragging={drag?.mode === 'item' && drag.id === it.id}
                pending={pending === it.id}
                onDown={(e) => startItem(e, it)}
                onPin={(e) => startString(e, it)}
                onClick={() => itemClick(it)}
                onRemove={() => removeItem(it.id)}
                onNote={(text) => setB((x) => ({ ...x, items: x.items.map((i) => (i.id === it.id ? { ...i, note: text } : i)) }))}
                onOpenDoc={onOpenDoc}
              />
            ))}

            {selLink &&
              (() => {
                const l = b.links.find((x) => x.id === selLink);
                const pa = l && pinOf(l.a);
                const pb = l && pinOf(l.b);
                if (!l || !pa || !pb) return null;
                return (
                  <div className="link-edit" style={{ left: (pa.x + pb.x) / 2, top: (pa.y + pb.y) / 2 + 24 }} onPointerDown={(e) => e.stopPropagation()}>
                    <input
                      value={l.why ?? ''}
                      maxLength={80}
                      placeholder={L('Why are they connected?', 'لماذا ربطتهما؟')}
                      onChange={(e) => setB((x) => ({ ...x, links: x.links.map((k) => (k.id === l.id ? { ...k, why: e.target.value } : k)) }))}
                      aria-label={L('Reason for this connection', 'سبب هذا الربط')}
                    />
                    <button className="link-cut" onClick={() => cut(l.id)}>✂ {L('Cut', 'قص الخيط')}</button>
                  </div>
                );
              })()}
          </div>

          {!b.items.length && (
            <div className="board-empty board-ui">
              <Icon name="board" size={34} />
              <b>{L('Your investigation board', 'سبورة التحقيق الخاصة بك')}</b>
              <p>{L('Drag people, evidence, times and documents from the box. Pull a red string from one pin to another to connect them. Add your own notes.', 'اسحب الأشخاص والأدلة والتوقيتات والمستندات من الصندوق. اسحب خيطًا أحمر من دبوس إلى آخر لتربطهما. وأضف ملاحظاتك الخاصة.')}</p>
              <button className="btn gold sm" onClick={quickStart}>{L('Start with the people', 'ابدأ بالأشخاص')}</button>
            </div>
          )}
          {pending && (
            <div className="board-ui link-hint">
              {L('Now tap the item to connect to…', 'الآن انقر على العنصر المراد ربطه…')}
              <button className="btn link" onClick={() => setPending(null)}>{L('Cancel', 'إلغاء')}</button>
            </div>
          )}
        </div>
        <p className="board-help muted small">
          {L('Drag the board to move around · wheel or pinch to zoom · drag a pin to tie a string · click a string to cut it · saved automatically', 'اسحب السبورة للتنقل · العجلة أو إصبعان للتكبير · اسحب الدبوس لربط خيط · انقر على الخيط لقصّه · الحفظ تلقائي')}
        </p>
      </div>

      {ghost && (
        <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          {ghostSrc?.pic && <PicView pic={ghostSrc.pic} fit="cover" />}
          <span>{ghostSrc ? (ghostSrc.time ? `${ghostSrc.time} · ` : '') + t(ghostSrc.label) : ghostDoc ? `${ghostDoc.number} · ${t(ghostDoc.title)}` : ''}</span>
        </div>
      )}

      {confirmClear && (
        <Modal onClose={() => setConfirmClear(false)} className="confirm" label={L('Clear the board', 'مسح السبورة')}>
          <h3>{L('Clear the whole board?', 'مسح السبورة بالكامل؟')}</h3>
          <p className="muted">{L('Every item, string and note will be removed. This cannot be undone.', 'ستُحذف كل العناصر والخيوط والملاحظات. لا يمكن التراجع عن ذلك.')}</p>
          <div className="row end">
            <button className="btn ghost" onClick={() => setConfirmClear(false)}>{L('Keep it', 'إبقاء')}</button>
            <button className="btn danger" onClick={() => { setB(emptyBoard()); setConfirmClear(false); sfx.paper(); }}>{L('Clear', 'مسح')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function BoardCard({
  c, it, r, dragging, pending, onDown, onPin, onClick, onRemove, onNote, onOpenDoc,
}: {
  c: CaseData;
  it: BoardItem;
  r: Resolved;
  dragging: boolean;
  pending: boolean;
  onDown: (e: React.PointerEvent) => void;
  onPin: (e: React.PointerEvent) => void;
  onClick: () => void;
  onRemove: () => void;
  onNote: (t: string) => void;
  onOpenDoc: (id: string) => void;
}) {
  const { L, t } = useStore();
  const style: CSSProperties = { left: it.x, top: it.y, width: widthOf(r.kind), transform: `rotate(${dragging ? 0 : it.rot}deg) scale(${dragging ? 1.05 : 1})` };
  const doc = r.docId ? c.documents.find((d) => d.id === r.docId) : undefined;
  const s = r.src;

  return (
    <div className={`bcard k-${r.kind} ${dragging ? 'dragging' : ''} ${pending ? 'pending' : ''}`} style={style} data-item={it.id} onPointerDown={onDown} onClick={onClick}>
      <span className="pin" onPointerDown={onPin} title={L('Drag to tie a string', 'اسحب لربط خيط')} role="button" aria-label={L('Tie a string from here', 'اربط خيطًا من هنا')} />
      <button className="bcard-x" onClick={(e) => { e.stopPropagation(); onRemove(); }} aria-label={L('Remove from board', 'إزالة من السبورة')}>×</button>

      {r.kind === 'note' && (
        <textarea
          className="note-text"
          value={it.note ?? ''}
          placeholder={L('Write your note…', 'اكتب ملاحظتك…')}
          onChange={(e) => onNote(e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
          dir="auto"
        />
      )}

      {r.kind === 'event' && s && (
        <div className="event-card">
          <span className="event-time">{s.time}</span>
          <span className="event-text">{t(s.label)}</span>
        </div>
      )}

      {(r.kind === 'person' || r.kind === 'evidence') && s && (
        <div className="polaroid-card">
          <div className="pc-img">
            {s.pic ? <PicView pic={s.pic} fit="cover" focus="50% 25%" /> : <span className="pc-icon"><Icon name={(s.icon ?? 'note') as IconName} size={46} /></span>}
          </div>
          <b>{t(s.label)}</b>
          {s.sub && <span>{t(s.sub)}</span>}
        </div>
      )}

      {r.kind === 'doc' && doc && (
        <div className="doc-card">
          <div className="dc-img"><PicView pic={doc.portrait ?? doc.thumb} fit="cover" focus="50% 20%" /></div>
          <b>{doc.number} · {t(doc.title)}</b>
          <button className="btn link xs" onClick={(e) => { e.stopPropagation(); onOpenDoc(doc.id); }}>
            <Icon name="eye" size={14} /> {L('Read', 'اقرأ')}
          </button>
        </div>
      )}
    </div>
  );
}

function StringLine({ l, a, b, selected, onSelect }: { l: BoardLink; a: { x: number; y: number } | null; b: { x: number; y: number } | null; selected: boolean; onSelect: () => void }) {
  if (!a || !b) return null;
  const d = sag(a, b);
  return (
    <g className={`string-g ${selected ? 'sel' : ''}`} data-link={l.id}>
      <path className="string-hit" d={d} onPointerDown={(e) => e.stopPropagation()} onClick={onSelect} />
      <path className="string shadow" d={d} transform="translate(3 5)" />
      <path className="string" d={d} />
      {l.why && (
        <text className="string-why" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + Math.min(80, Math.hypot(a.x - b.x, a.y - b.y) * 0.12) / 2 - 6}>
          {l.why}
        </text>
      )}
    </g>
  );
}

function sag(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + Math.min(80, Math.hypot(a.x - b.x, a.y - b.y) * 0.12);
  return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
}

const clampN = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

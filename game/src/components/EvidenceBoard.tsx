import { useRef, useState } from 'react';
import { useGame, uid } from '../engine/store';
import { sfx } from '../engine/sound';
import type { BoardCard } from '../engine/types';
import { pinEvidence } from './Fact';
import { navigate } from './Room';
import { kindLabel } from './DocViewer';

const CARD_W = 210;

export default function EvidenceBoard() {
  const { c, s, set, toast, L } = useGame();
  const { cards, links } = s.board;
  const [connect, setConnect] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [editLink, setEditLink] = useState<string | null>(null);
  const [tray, setTray] = useState(true);
  const boardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);

  const available = c.evidence.filter((e) => s.opened.includes(e.docId));
  const evById = new Map(c.evidence.map((e) => [e.id, e]));
  const W = Math.max(1400, ...cards.map((x) => x.x + CARD_W + 120));
  const H = Math.max(900, ...cards.map((x) => x.y + 260));

  const patchCard = (id: string, patch: Partial<BoardCard>) =>
    set((p) => ({ ...p, board: { ...p.board, cards: p.board.cards.map((x) => (x.id === id ? { ...x, ...patch } : x)) } }));
  const removeCard = (id: string) =>
    set((p) => ({ ...p, board: { ...p.board, cards: p.board.cards.filter((x) => x.id !== id), links: p.board.links.filter((l) => l.from !== id && l.to !== id) } }));

  const clickCard = (id: string) => {
    if (!connect) return;
    if (!pending) {
      setPending(id);
      sfx.click();
    } else if (pending !== id) {
      const exists = links.some((l) => (l.from === pending && l.to === id) || (l.from === id && l.to === pending));
      if (!exists) {
        const lid = uid();
        set((p) => ({ ...p, board: { ...p.board, links: [...p.board.links, { id: lid, from: pending, to: id, label: '' }] } }));
        setEditLink(lid);
        sfx.pin();
      }
      setPending(null);
    }
  };

  const onPointerDown = (e: React.PointerEvent, card: BoardCard) => {
    if ((e.target as HTMLElement).closest('button,textarea,input,a')) return;
    const r = boardRef.current!.getBoundingClientRect();
    drag.current = { id: card.id, dx: e.clientX - r.left - card.x, dy: e.clientY - r.top - card.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const r = boardRef.current!.getBoundingClientRect();
    const x = Math.max(0, e.clientX - r.left - d.dx);
    const y = Math.max(0, e.clientY - r.top - d.dy);
    d.moved = true;
    patchCard(d.id, { x: Math.round(x), y: Math.round(y) });
  };
  const onPointerUp = (card: BoardCard) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) clickCard(card.id);
  };

  const pinPoint = (id: string) => {
    const cd = cards.find((x) => x.id === id);
    return cd ? { x: cd.x + CARD_W / 2, y: cd.y + 10 } : { x: 0, y: 0 };
  };

  return (
    <div className={`board-tool ${tray ? 'with-tray' : ''}`}>
      <div className="board-bar">
        <div className="bb-left">
          <h2>{L('Evidence Board', 'لوحة الأدلة')}</h2>
          <span className="muted">{cards.length} {L('pinned', 'مثبّت')} · {links.length} {L('connections', 'روابط')}</span>
        </div>
        <div className="bb-tools">
          <button className={`btn-ghost sm ${tray ? 'on' : ''}`} onClick={() => setTray((v) => !v)} aria-pressed={tray}>{L('Evidence tray', 'درج الأدلة')}</button>
          <button
            className={`btn-ghost sm ${connect ? 'on' : ''}`}
            aria-pressed={connect}
            onClick={() => {
              setConnect((v) => !v);
              setPending(null);
            }}
          >
            🧵 {connect ? L('Connecting… (click 2 cards)', 'جارٍ الربط… (اضغط بطاقتين)') : L('Connect', 'ربط')}
          </button>
          <button
            className="btn-ghost sm"
            onClick={() => {
              const n = cards.length;
              sfx.pin();
              set((p) => ({ ...p, board: { ...p.board, cards: [...p.board.cards, { id: uid(), kind: 'note', text: '', x: 60 + (n % 4) * 60, y: 60 + (n % 4) * 40, color: 'yellow' }] } }));
            }}
          >
            ✎ {L('Hypothesis note', 'ملاحظة فرضية')}
          </button>
          <button
            className="btn-gold sm"
            onClick={() => {
              sfx.stamp();
              set((p) => ({ ...p, board: { ...p.board, savedAt: Date.now() } }));
              toast(L('Evidence Board saved', 'تم حفظ لوحة الأدلة'), 'teal');
            }}
          >
            {L('Save board', 'احفظ اللوحة')}
          </button>
        </div>
      </div>

      <div className="board-wrap">
        {tray && (
          <aside className="board-tray" aria-label={L('Evidence tray', 'درج الأدلة')}>
            <h4>{L('Discovered evidence', 'الأدلة المكتشفة')}</h4>
            {available.length === 0 && <p className="muted">{L('Open documents to discover evidence.', 'افتح المستندات لاكتشاف الأدلة.')}</p>}
            <ul>
              {available.map((e) => {
                const on = cards.some((x) => x.refId === e.id);
                return (
                  <li key={e.id} className={s.marked.includes(e.id) ? 'marked' : ''}>
                    <button
                      disabled={on}
                      onClick={() => {
                        sfx.pin();
                        set((p) => pinEvidence(p, e.id));
                      }}
                      title={on ? L('Already on the board', 'موجود على اللوحة') : L('Pin to board', 'ثبّت على اللوحة')}
                    >
                      <span className={`kind k-${e.kind}`}>{kindLabel(e.kind, L)}</span>
                      <span className="tr-title">{e.title}</span>
                      <span className="tr-add">{on ? '📌' : '+'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="fineprint">{L('★ highlighted lines appear with a gold edge.', '★ الأسطر المميّزة تظهر بإطار ذهبي.')}</p>
          </aside>
        )}

        <div className="cork-scroll">
          <div className={`cork ${connect ? 'connecting' : ''}`} ref={boardRef} style={{ width: W, height: H }} onPointerMove={onPointerMove}>
            {cards.length === 0 && (
              <div className="cork-empty">
                <b>{L('Your board is empty.', 'لوحتك فارغة.')}</b>
                <span>{L('Pin evidence from the tray or from any document, add hypothesis notes, then connect related items with red string.', 'ثبّت أدلة من الدرج أو من أي مستند، وأضف ملاحظات فرضيات، ثم اربط العناصر المترابطة بخيط أحمر.')}</span>
              </div>
            )}
            <svg className="strings" width={W} height={H} aria-hidden>
              {links.map((l) => {
                const a = pinPoint(l.from);
                const b = pinPoint(l.to);
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2 + 24;
                return <path key={l.id} d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`} className="string" />;
              })}
            </svg>
            {links.map((l) => {
              const a = pinPoint(l.from);
              const b = pinPoint(l.to);
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 + 12;
              return (
                <div key={l.id} className="link-chip" style={{ left: mx, top: my }}>
                  {editLink === l.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setEditLink(null);
                      }}
                    >
                      <input
                        autoFocus
                        value={l.label}
                        placeholder={L('Why are these linked?', 'لماذا يرتبطان؟')}
                        onChange={(e) => set((p) => ({ ...p, board: { ...p.board, links: p.board.links.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)) } }))}
                        aria-label={L('Connection label', 'وصف الرابط')}
                      />
                      <button type="submit" aria-label={L('Done', 'تم')}>✓</button>
                      <button type="button" aria-label={L('Delete connection', 'احذف الرابط')} onClick={() => set((p) => ({ ...p, board: { ...p.board, links: p.board.links.filter((x) => x.id !== l.id) } }))}>
                        🗑
                      </button>
                    </form>
                  ) : (
                    <button onClick={() => setEditLink(l.id)}>{l.label || L('+ label', '+ وصف')}</button>
                  )}
                </div>
              );
            })}
            {cards.map((card) => {
              const ev = card.refId ? evById.get(card.refId) : undefined;
              const doc = ev ? c.documents.find((d) => d.id === ev.docId) : undefined;
              return (
                <div
                  key={card.id}
                  className={`bcard ${card.kind} ${card.color ?? ''} ${pending === card.id ? 'pending' : ''} ${ev && s.marked.includes(ev.id) ? 'marked' : ''}`}
                  style={{ left: card.x, top: card.y, width: CARD_W }}
                  tabIndex={0}
                  aria-label={ev ? `${L('Evidence', 'دليل')}: ${ev.title}` : L('Hypothesis note', 'ملاحظة فرضية')}
                  onPointerDown={(e) => onPointerDown(e, card)}
                  onPointerUp={() => onPointerUp(card)}
                  onKeyDown={(e) => {
                    if ((e.target as HTMLElement).tagName === 'TEXTAREA') return;
                    const step = e.shiftKey ? 40 : 10;
                    if (e.key === 'ArrowLeft') patchCard(card.id, { x: Math.max(0, card.x - step) });
                    else if (e.key === 'ArrowRight') patchCard(card.id, { x: card.x + step });
                    else if (e.key === 'ArrowUp') patchCard(card.id, { y: Math.max(0, card.y - step) });
                    else if (e.key === 'ArrowDown') patchCard(card.id, { y: card.y + step });
                    else if (e.key === 'Enter') clickCard(card.id);
                    else if (e.key === 'Delete') removeCard(card.id);
                    else return;
                    e.preventDefault();
                  }}
                >
                  <span className="pin" aria-hidden />
                  <button className="bc-x" onClick={() => removeCard(card.id)} aria-label={L('Remove from board', 'أزل من اللوحة')}>×</button>
                  {ev ? (
                    <>
                      <div className="bc-top">
                        <span className={`kind k-${ev.kind}`}>{kindLabel(ev.kind, L)}</span>
                        {ev.time && <span className="bc-time">{ev.time}</span>}
                      </div>
                      <div className="bc-title">{ev.title}</div>
                      <div className="bc-detail">{ev.detail}</div>
                      {doc && (
                        <button className="bc-src" onClick={() => navigate({ kind: 'doc', id: doc.id })}>
                          ↗ {L('Doc', 'مستند')} {doc.number}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="bc-top">
                        <span className="kind k-note">{L('hypothesis', 'فرضية')}</span>
                        <span className="colors">
                          {(['yellow', 'blue', 'pink'] as const).map((col) => (
                            <button key={col} className={`dot ${col}`} onClick={() => patchCard(card.id, { color: col })} aria-label={`${L('note color', 'لون الملاحظة')} ${col}`} />
                          ))}
                        </span>
                      </div>
                      <textarea
                        value={card.text}
                        onChange={(e) => patchCard(card.id, { text: e.target.value })}
                        placeholder={L('Write a hypothesis or annotation…', 'اكتب فرضية أو تعليقًا…')}
                        rows={4}
                        aria-label={L('Note text', 'نص الملاحظة')}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="board-help">
        {L(
          'Drag cards to arrange · Connect, then click two cards to tie them · click a string label to explain the link · keyboard: arrows move, Enter connects, Delete removes.',
          'اسحب البطاقات لترتيبها · اضغط ربط ثم بطاقتين لربطهما · اضغط على وصف الخيط لشرح الرابط · لوحة المفاتيح: الأسهم للتحريك، Enter للربط، Delete للحذف.',
        )}
      </p>
    </div>
  );
}

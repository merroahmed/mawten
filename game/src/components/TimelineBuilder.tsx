import { useState } from 'react';
import { useGame, uid } from '../engine/store';
import { sfx } from '../engine/sound';
import type { TimelineCard } from '../engine/types';
import SortableList from './Sortable';
import { navigate } from './Room';

export default function TimelineBuilder() {
  const { c, s, set, toast, stage, L } = useGame();
  const defs = new Map(c.timelineEvents.map((e) => [e.id, e]));
  const timeOf = (x: TimelineCard) => x.time ?? defs.get(x.id)?.time ?? '—';
  const textOf = (x: TimelineCard) => x.text ?? defs.get(x.id)?.text ?? '';
  const srcOf = (x: TimelineCard) => defs.get(x.id)?.sourceLabel ?? x.sourceLabel;
  const cards = s.timeline.cards;
  const [editing, setEditing] = useState<string | null>(null);
  const [focusDoc, setFocusDoc] = useState<string | null>(null);
  const [newTime, setNewTime] = useState('');
  const [newText, setNewText] = useState('');

  const update = (id: string, patch: Partial<TimelineCard>) =>
    set((p) => ({ ...p, timeline: { ...p.timeline, cards: p.timeline.cards.map((x) => (x.id === id ? { ...x, ...patch } : x)) } }));

  const save = () => {
    sfx.stamp();
    set((p) => ({ ...p, opened: p.opened.includes('d07') ? p.opened : [...p.opened, 'd07'], timeline: { ...p.timeline, savedAt: Date.now() } }));
    toast(L('Timeline filed to the case record', 'تم تقديم الخط الزمني إلى سجل القضية'), 'teal');
  };

  const sources = Array.from(new Set(cards.filter((x) => x.sourceDocId).map((x) => x.sourceDocId!)));

  return (
    <div className="timeline-tool scroll-y">
      <div className="tool-head">
        <div>
          <div className="tool-kicker">{L('Document 07 · IT-007', 'المستند 07 · IT-007')}</div>
          <h2>{L('Investigation Timeline', 'الخط الزمني للتحقيق')}</h2>
          <p>
            {L(
              'The event cards arrived out of order. Drag them by the ⠿ handle (or focus a handle and use ↑ ↓) into chronological order. Edit descriptions, attach notes, and check each card against its source.',
              'وصلت بطاقات الأحداث بغير ترتيب. اسحبها من المقبض ⠿ (أو ركّز على المقبض واستخدم ↑ ↓) لترتيبها زمنيًا. عدّل الأوصاف، وأضف ملاحظات، وطابق كل بطاقة مع مصدرها.',
            )}
          </p>
        </div>
        <div className="tool-actions">
          <button className="btn-gold" onClick={save}>
            {s.timeline.savedAt ? L('Re-file timeline', 'أعد تقديم الخط الزمني') : L('File timeline', 'قدّم الخط الزمني')}
          </button>
          {s.timeline.savedAt && <small className="muted">{L('Filed', 'قُدّم')} {new Date(s.timeline.savedAt).toLocaleTimeString(L('en-GB', 'ar-EG-u-nu-latn'), { hour: '2-digit', minute: '2-digit' })}</small>}
          {stage < 2 && <small className="muted">{L('Tip: examine documents 02–06 first.', 'نصيحة: افحص المستندات 02–06 أولًا.')}</small>}
        </div>
      </div>

      <div className="src-filter" aria-label={L('Compare by source', 'قارن حسب المصدر')}>
        <span>{L('Compare sources:', 'قارن المصادر:')}</span>
        <button className={!focusDoc ? 'on' : ''} onClick={() => setFocusDoc(null)}>{L('All', 'الكل')}</button>
        {sources.map((d) => {
          const doc = c.documents.find((x) => x.id === d)!;
          return (
            <button key={d} className={focusDoc === d ? 'on' : ''} onClick={() => setFocusDoc(focusDoc === d ? null : d)}>
              {doc.number} · {doc.title}
            </button>
          );
        })}
      </div>

      <div className="tl-rail">
        <div className="tl-day">{L('SUNDAY 14 JUNE → MONDAY 15 JUNE 2026', 'الأحد 14 يونيو ← الاثنين 15 يونيو 2026')}</div>
        <SortableList
          label={L('Timeline events', 'أحداث الخط الزمني')}
          items={cards}
          onChange={(next) => set((p) => ({ ...p, timeline: { ...p.timeline, cards: next } }))}
          render={(card, i, handle, dragging) => (
            <div className={`tl-card ${dragging ? 'drag' : ''} ${focusDoc && card.sourceDocId !== focusDoc ? 'dim' : ''} ${card.custom ? 'custom' : ''}`}>
              <span className="tl-handle" {...handle}>
                <span className="tl-pos">{i + 1}</span>⠿
              </span>
              <div className="tl-main">
                {editing === card.id ? (
                  <div className="tl-edit">
                    <input value={timeOf(card)} onChange={(e) => update(card.id, { time: e.target.value })} aria-label={L('Event time', 'وقت الحدث')} />
                    <input value={textOf(card)} onChange={(e) => update(card.id, { text: e.target.value })} aria-label={L('Event description', 'وصف الحدث')} />
                    <button className="btn-ghost sm" onClick={() => setEditing(null)}>{L('Done', 'تم')}</button>
                  </div>
                ) : (
                  <>
                    <div className="tl-time">{timeOf(card)}</div>
                    <div className="tl-text">{textOf(card)}</div>
                  </>
                )}
                <input
                  className="tl-note"
                  value={card.note}
                  onChange={(e) => update(card.id, { note: e.target.value })}
                  placeholder={L('+ add a note', '+ أضف ملاحظة')}
                  aria-label={`${L('Note for', 'ملاحظة على')} ${textOf(card)}`}
                />
              </div>
              <div className="tl-side">
                {card.sourceDocId ? (
                  <button className="src-badge" onClick={() => navigate({ kind: 'doc', id: card.sourceDocId! })} title={L('Open source document', 'افتح المستند المصدر')}>
                    {srcOf(card)}
                  </button>
                ) : (
                  <span className="src-badge mine">{L('My event', 'حدث أضفته')}</span>
                )}
                <span className="tl-btns">
                  <button className="link" onClick={() => setEditing(editing === card.id ? null : card.id)}>{L('Edit', 'تعديل')}</button>
                  {card.custom && (
                    <button className="link danger" onClick={() => set((p) => ({ ...p, timeline: { ...p.timeline, cards: p.timeline.cards.filter((x) => x.id !== card.id) } }))}>
                      {L('Remove', 'حذف')}
                    </button>
                  )}
                </span>
              </div>
            </div>
          )}
        />
      </div>

      <form
        className="tl-add"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newText.trim()) return;
          set((p) => ({
            ...p,
            timeline: { ...p.timeline, cards: [...p.timeline.cards, { id: `u-${uid()}`, time: newTime.trim() || '—', text: newText.trim(), note: '', custom: true }] },
          }));
          setNewText('');
          setNewTime('');
          sfx.pin();
        }}
      >
        <span>{L('Add your own event:', 'أضف حدثًا من عندك:')}</span>
        <input value={newTime} onChange={(e) => setNewTime(e.target.value)} placeholder={L('Time (e.g. Sunday 6:20 PM)', 'الوقت (مثال: الأحد 6:20 مساءً)')} aria-label={L('New event time', 'وقت الحدث الجديد')} />
        <input value={newText} onChange={(e) => setNewText(e.target.value)} placeholder={L('What happened? (cite a source)', 'ماذا حدث؟ (اذكر المصدر)')} aria-label={L('New event description', 'وصف الحدث الجديد')} />
        <button className="btn-ghost sm" type="submit">{L('Add', 'إضافة')}</button>
      </form>
    </div>
  );
}

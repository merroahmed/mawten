import { useState } from 'react';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { solved, useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon } from '../ui/Controls';
import { PicView } from '../ui/Pic';

type Sel = { kind: 'book' | 'ornament'; shelf: number; id: string };

/** The riddle of the third shelf: examine the bookcases, press, pull — and find the way out. */
export default function Library({ c }: { c: CaseData }) {
  const { L, t, progress, update } = useStore();
  const spec = c.puzzles!.library!;
  const p = progress(c.id);
  const done = solved(p, 'library');
  const [sel, setSel] = useState<Sel | null>(null);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' | 'info' } | null>(null);
  const [opening, setOpening] = useState(false);
  const hints = p.puzzles?.library?.hints ?? 0;
  const tries = p.puzzles?.library?.tries ?? 0;

  const save = (patch: Partial<{ done: boolean; tries: number; hints: number }>) =>
    update(c.id, (x) => {
      const old = x.puzzles?.library ?? { done: false, tries: 0 };
      return { ...x, puzzles: { ...x.puzzles, library: { ...old, ...patch } } };
    });

  const book = (s: Sel) => spec.shelves[s.shelf].books.find((b) => b.id === s.id);
  const label = (s: Sel) => (s.kind === 'ornament' ? t(spec.shelves[s.shelf].ornament.label) : t(book(s)!.label));
  const note = (s: Sel) => (s.kind === 'ornament' ? t(spec.shelves[s.shelf].ornament.note) : t(book(s)!.note));

  const act = (s: Sel) => {
    if (done || opening) return;
    const id = s.id;
    if (spec.steps[step] === id) {
      const next = step + 1;
      setStep(next);
      if (next === spec.steps.length) {
        sfx.unlock();
        setOpening(true);
        setMsg({ text: t(spec.done), tone: 'ok' });
        setTimeout(() => {
          save({ done: true });
          setOpening(false);
        }, 3200);
      } else {
        sfx.stamp();
        setMsg({ text: L('A soft click inside the wall. Something has been released.', 'طقطقة خفيفة داخل الجدار. شيء ما تحرر.'), tone: 'ok' });
      }
      return;
    }
    if (spec.early[id]) {
      sfx.click();
      setMsg({ text: t(spec.early[id]), tone: 'info' });
      return;
    }
    if (s.kind === 'book' && book(s)?.tilt) {
      sfx.paper();
      setMsg({ text: note(s), tone: 'info' });
      return;
    }
    sfx.wrong();
    setStep(0);
    save({ tries: tries + 1 });
    setMsg({ text: s.kind === 'ornament' ? L('You press the carving. Nothing moves.', 'تضغط على الزخرفة. لا شيء يتحرك.') : L('You pull the book out and push it back. Nothing happens.', 'تسحب الكتاب ثم تعيده. لا شيء يحدث.'), tone: 'bad' });
  };

  const hint = () => {
    sfx.page();
    save({ hints: Math.min(spec.hints.length, hints + 1) });
  };

  const open = done || opening;

  return (
    <div className="library-page">
      <header className="section-head">
        <p className="eyebrow">{L('The library', 'المكتبة')}</p>
        <h2>{L('The riddle of the third shelf', 'لغز الرف الثالث')}</h2>
        <p className="muted">
          {L(
            'Stand where Yasin stood. Examine the bookcases, the books and the carvings above them. Pressing or pulling the wrong thing costs you — examining is free.',
            'قف حيث وقف ياسين. افحص الأرفف والكتب والزخارف فوقها. الضغط أو السحب الخاطئ يُحسب عليك — أما الفحص فمجاني.',
          )}
        </p>
      </header>

      <div className={`lib-room ${open ? 'open' : ''}`}>
        <div className="lib-backdrop" aria-hidden>
          <PicView pic={spec.backdrop} fit="cover" />
        </div>
        <div className="lib-cases">
          {spec.shelves.map((sh, si) => {
            const third = si === spec.shelves.length - 1;
            return (
              <section key={si} className={`bookcase ${third ? 'third' : ''}`} aria-label={t(sh.label)}>
                {third && (
                  <div className="lib-behind" aria-hidden={!open}>
                    <PicView pic={spec.open} fit="cover" />
                  </div>
                )}
                <div className="case-door">
                  <button
                    className={`ornament o-${sh.ornament.id} ${sel?.id === sh.ornament.id ? 'sel' : ''}`}
                    onClick={() => { sfx.click(); setSel({ kind: 'ornament', shelf: si, id: sh.ornament.id }); }}
                    aria-label={t(sh.ornament.label)}
                  >
                    <Carving id={sh.ornament.id} />
                  </button>
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="shelf-row">
                      {row === 1
                        ? sh.books.map((b, bi) => (
                            <button
                              key={b.id}
                              className={`book ${b.tilt ? 'tilt' : ''} ${b.id === 'b33' ? 'blue' : ''} ${sel?.id === b.id ? 'sel' : ''}`}
                              style={{ '--c': b.color, '--h': `${78 + ((bi * 13 + si * 7) % 20)}%` } as React.CSSProperties}
                              onClick={() => { sfx.click(); setSel({ kind: 'book', shelf: si, id: b.id }); }}
                              aria-label={t(b.label)}
                            >
                              <span>{t(b.label)}</span>
                            </button>
                          ))
                        : Array.from({ length: 9 }, (_, k) => <i key={k} className="filler" style={{ '--h': `${60 + ((k * 17 + row * 11 + si * 5) % 35)}%` } as React.CSSProperties} />)}
                    </div>
                  ))}
                </div>
                <p className="case-label">{t(sh.label)}</p>
              </section>
            );
          })}
        </div>
      </div>

      <div className="lib-panel">
        {sel && !done ? (
          <div className="lib-sel">
            <b>{label(sel)}</b>
            <p>{note(sel)}</p>
            <div className="row">
              <button className="btn gold sm" onClick={() => act(sel)} disabled={opening}>
                {sel.kind === 'ornament' ? L('Press it', 'اضغط عليها') : L('Pull it', 'اسحبه')}
              </button>
              <button className="btn ghost sm" onClick={() => setSel(null)}>{L('Step back', 'ابتعد')}</button>
            </div>
          </div>
        ) : !done ? (
          <p className="muted">{L('Tap a book or a carving to examine it.', 'انقر على كتاب أو زخرفة لفحصها.')}</p>
        ) : null}
        {msg && <p className={`lib-msg ${msg.tone}`} role="status">{msg.text}</p>}
        {done && (
          <div className="lib-done">
            <p className="lib-msg ok">{t(spec.done)}</p>
            <div className="row">
              <button className="btn gold" onClick={() => go({ name: 'case', caseId: c.id, tab: 'finale' }, true)}>
                {L('Face the final challenge', 'واجه التحدي النهائي')} <Icon name="next" size={16} />
              </button>
              <button className="btn ghost" onClick={() => go({ name: 'case', caseId: c.id, tab: 'board' }, true)}>
                <Icon name="board" size={16} /> {L('Pin it to the board', 'ثبّته على السبورة')}
              </button>
            </div>
          </div>
        )}
        {!done && (
          <div className="lib-hints">
            {spec.hints.slice(0, hints).map((h, i) => <p key={i} className="margin-note">{t(h)}</p>)}
            {hints < spec.hints.length && (
              <button className="btn link sm" onClick={hint}>
                <Icon name="search" size={14} /> {L('A hint (costs a little)', 'تلميح (يكلّف قليلًا)')}
              </button>
            )}
            <p className="muted small">{L(`Wrong moves: ${tries}`, `حركات خاطئة: ${tries}`)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** The carvings above the bookcases, drawn. */
function Carving({ id }: { id: string }) {
  if (id === 'o-books')
    return (
      <svg viewBox="0 0 60 40" aria-hidden>
        <rect x="14" y="26" width="32" height="8" rx="1" />
        <rect x="17" y="17" width="28" height="8" rx="1" />
        <rect x="15" y="8" width="30" height="8" rx="1" />
      </svg>
    );
  if (id === 'o-crescent')
    return (
      <svg viewBox="0 0 60 40" aria-hidden>
        <path d="M34 6a14 14 0 1 0 0 28a11 11 0 1 1 0-28z" />
        <path d="M44 14l1.6 3.4 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 60 40" aria-hidden>
      <circle cx="30" cy="20" r="11" />
      <path d="M30 6l3 5 5-3-1 6 6 1-5 4 4 4-6 0 1 6-5-3-2 5-2-5-5 3 1-6-6 0 4-4-5-4 6-1-1-6 5 3z" />
    </svg>
  );
}

import { useEffect, useState } from 'react';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { docOpen, sealNeedsMet, solved, useStore } from '../engine/store';
import type { Tab } from '../engine/router';
import type { CaseDoc } from '../engine/types';
import { sfx } from '../engine/sound';
import { Icon, LangSwitch, Modal, SoundButton, type IconName } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import DocViewer from '../ui/DocViewer';
import InfoCards from './InfoCards';
import Board from './Board';
import Suspects from './Suspects';
import Timeline from './Timeline';
import Questions from './Questions';
import Library from './Library';
import Finale from './Finale';

export default function Investigation({ c, tab }: { c: CaseData; tab: Tab }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  // A document left open does not follow the player to another tab.
  useEffect(() => {
    setOpenDoc(null);
  }, [tab]);

  const answered = c.questions?.filter((q) => p.answers?.[q.id]?.ok).length ?? 0;
  const tabs: { id: Tab; icon: IconName; label: string; badge?: string }[] = [
    { id: 'file', icon: 'file', label: L('Case file', 'ملف القضية'), badge: `${p.opened.length}/${c.documents.length}` },
    { id: 'cards', icon: 'cards', label: c.cardsPage ? t(c.cardsPage.tab) : L('Info cards', 'كروت المعلومات'), badge: `${p.cardsRead.length}/${c.infoCards.length}` },
    { id: 'board', icon: 'board', label: L('Board', 'سبورة التحقيق'), badge: p.board.items.length ? String(p.board.items.length) : undefined },
    ...(c.timeline ? [{ id: 'timeline' as Tab, icon: 'clock' as IconName, label: L('Timeline', 'خط الأحداث') }] : []),
    ...(c.questions ? [{ id: 'questions' as Tab, icon: 'search' as IconName, label: L('Questions', 'أسئلة التحقيق'), badge: `${answered}/${c.questions.length}` }] : []),
    ...(c.puzzles?.library ? [{ id: 'library' as Tab, icon: 'eye' as IconName, label: L('The library', 'المكتبة'), badge: solved(p, 'library') ? '✓' : undefined }] : []),
    { id: 'suspects', icon: 'suspects', label: c.finale ? L('The people', 'الأشخاص') : L('Suspects', 'المشتبه فيهم') },
    ...(c.finale ? [{ id: 'finale' as Tab, icon: 'star' as IconName, label: L('Final challenge', 'التحدي النهائي') }] : []),
  ];

  return (
    <div className={`inv tab-${tab}`}>
      <div className="inv-bg" aria-hidden>
        <PicView pic={c.desk} fit="cover" focus="50% 60%" />
      </div>
      <header className="inv-top">
        <button className="icon-btn" onClick={() => go({ name: 'home' })} aria-label={L('Back to the cases', 'العودة للقضايا')}>
          <Icon name="back" />
        </button>
        <div className="inv-title">
          <span>{L('CASE', 'القضية')} {c.number}</span>
          <b>{t(c.title)}</b>
        </div>
        <nav className="inv-tabs" aria-label={L('Investigation', 'التحقيق')}>
          {tabs.map((x) => (
            <button
              key={x.id}
              className={tab === x.id ? 'on' : ''}
              aria-current={tab === x.id ? 'page' : undefined}
              onClick={() => {
                sfx.click();
                go({ name: 'case', caseId: c.id, tab: x.id }, true);
              }}
            >
              <Icon name={x.icon} size={18} />
              <span className="tab-label">{x.label}</span>
              {x.badge && <em>{x.badge}</em>}
            </button>
          ))}
        </nav>
        <div className="inv-actions">
          <SoundButton />
          <LangSwitch />
        </div>
      </header>

      <main className="inv-main">
        {tab === 'file' && <CaseFile c={c} onOpen={setOpenDoc} />}
        {tab === 'cards' && <InfoCards c={c} />}
        {tab === 'board' && <Board c={c} onOpenDoc={setOpenDoc} />}
        {tab === 'suspects' && <Suspects c={c} onOpenDoc={setOpenDoc} />}
        {tab === 'timeline' && c.timeline && <Timeline c={c} />}
        {tab === 'questions' && c.questions && <Questions c={c} onOpenDoc={setOpenDoc} />}
        {tab === 'library' && c.puzzles?.library && <Library c={c} />}
        {tab === 'finale' && c.finale && <Finale c={c} />}
      </main>

      {openDoc && <DocViewer c={c} id={openDoc} onNavigate={setOpenDoc} onClose={() => setOpenDoc(null)} />}
    </div>
  );
}

function CaseFile({ c, onOpen }: { c: CaseData; onOpen: (id: string) => void }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const [fresh, setFresh] = useState(false);
  const [seal, setSeal] = useState<CaseDoc | null>(null);
  useEffect(() => {
    // First visit after the story: doc 01 lands on the desk.
    if (!p.opened.length) setFresh(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const all = p.opened.length === c.documents.length;

  return (
    <div className="casefile">
      <section className="rail" aria-label={L('Documents', 'المستندات')}>
        {c.docGroups.map((g, gi) => (
          <div className="rail-group" key={gi}>
            <h3>{t(g)}</h3>
            <div className="rail-docs">
              {c.documents
                .filter((d) => d.group === gi)
                .map((d, i) => {
                  const read = p.opened.includes(d.id);
                  if (!docOpen(d, p))
                    return (
                      <button
                        key={d.id}
                        className={`thumb sealed ${sealNeedsMet(d, p) ? 'ready' : ''}`}
                        style={{ '--r': `${((i * 37) % 7) - 3}deg` } as React.CSSProperties}
                        onClick={() => {
                          sfx.click();
                          setSeal(d);
                        }}
                        aria-label={`${d.number} — ${t(d.title)} (${L('sealed', 'مختوم')})`}
                      >
                        <span className="thumb-paper"><PicView pic={d.thumb} fit="cover" /></span>
                        <span className="thumb-num">{d.number}</span>
                        <span className="thumb-title">{t(d.title)}</span>
                        <span className="thumb-lock"><Icon name="lock" size={22} /></span>
                        <span className="thumb-tag">{sealNeedsMet(d, p) ? L('Ready to request', 'جاهز للطلب') : L('Sealed', 'مختوم')}</span>
                      </button>
                    );
                  return (
                    <button
                      key={d.id}
                      className={`thumb ${read ? 'read' : 'unread'} ${fresh && d.id === c.documents[0].id ? 'landing' : ''}`}
                      style={{ '--r': `${((i * 37) % 7) - 3}deg` } as React.CSSProperties}
                      onClick={() => {
                        sfx.paper();
                        onOpen(d.id);
                      }}
                      aria-label={`${d.number} — ${t(d.title)}${read ? ` (${L('read', 'مقروء')})` : ''}`}
                    >
                      <span className="thumb-paper">
                        <PicView pic={d.portrait ?? d.thumb} fit="cover" focus="50% 22%" />
                      </span>
                      <span className="thumb-num">{d.number}</span>
                      <span className="thumb-title">{t(d.title)}</span>
                      {read && <span className="thumb-read"><Icon name="check" size={14} /></span>}
                      {d.classified && <span className="thumb-tag">{L('Confidential', 'سرّي')}</span>}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </section>

      <section className="desk-brief">
        <div className="brief-photo">
          {c.brief.pic && <PicView pic={c.brief.pic} fit="cover" focus="50% 30%" />}
          <span className="pin" />
          <span className="brief-caption">{t(c.brief.caption)}</span>
        </div>
        <div className="brief-text">
          <p className="eyebrow">{L('Your orders, Detective', 'مهمتك أيها المحقق')}</p>
          <h2>{t(c.brief.question)}</h2>
          <ol className="checklist">
            {c.brief.steps.map((st, i) => {
              const ok =
                (st.docs ? st.docs.every((x) => p.opened.includes(x)) : true) &&
                (st.links ? p.board.links.length >= st.links : true) &&
                (st.puzzle ? solved(p, st.puzzle) : true) &&
                (st.done === 'accused' ? !!p.last : st.done === 'timeline' ? (p.timelineChecks ?? 0) > 0 : st.done === 'questions' ? (c.questions ?? []).every((q) => p.answers?.[q.id]?.ok) : true);
              return <li key={i} className={ok ? 'ok' : ''}>{t(st.text)}</li>;
            })}
          </ol>
          <div className="brief-progress">
            <span style={{ width: `${(p.opened.length / c.documents.length) * 100}%` }} />
          </div>
          <p className="muted small">
            {p.opened.length}/{c.documents.length} {L('documents read', 'مستند مقروء')}
            {all ? ' · ' + L('The file is complete.', 'اكتمل الملف.') : ''}
          </p>
          <div className="row">
            <button className="btn gold" onClick={() => go({ name: 'case', caseId: c.id, tab: 'board' }, true)}>
              <Icon name="board" size={18} /> {L('Go to the board', 'إلى السبورة')}
            </button>
            {c.finale ? (
              <button className="btn ghost" onClick={() => go({ name: 'case', caseId: c.id, tab: 'library' }, true)}>
                <Icon name="eye" size={18} /> {L('Go to the library', 'إلى المكتبة')}
              </button>
            ) : (
              <button className="btn ghost" onClick={() => go({ name: 'case', caseId: c.id, tab: 'suspects' }, true)}>
                <Icon name="suspects" size={18} /> {L('Face the suspects', 'واجه المشتبه فيهم')}
              </button>
            )}
          </div>
        </div>
      </section>
      {seal && <SealModal c={c} doc={seal} onClose={() => setSeal(null)} onOpen={(id) => { setSeal(null); onOpen(id); }} />}
    </div>
  );
}

/** Asking for a sealed document (the lab report). */
function SealModal({ c, doc, onClose, onOpen }: { c: CaseData; doc: CaseDoc; onClose: () => void; onOpen: (id: string) => void }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const ready = sealNeedsMet(doc, p);
  const needs = doc.sealed!.needs;
  const [sending, setSending] = useState(false);
  const request = () => {
    setSending(true);
    sfx.stamp();
    setTimeout(() => {
      sfx.unlock();
      update(c.id, (x) => ({ ...x, requested: [...new Set([...(x.requested ?? []), doc.id])] }));
      onOpen(doc.id);
    }, 1300);
  };
  return (
    <Modal onClose={onClose} className="confirm seal-modal" label={t(doc.title)}>
      <p className="eyebrow">{doc.number} · {L('Sealed', 'مختوم')}</p>
      <h3>{t(doc.title)}</h3>
      <p>{t(doc.sealed!.why)}</p>
      <ul className="seal-needs">
        {(needs.docs ?? []).map((id) => {
          const d = c.documents.find((x) => x.id === id)!;
          return <li key={id} className={p.opened.includes(id) ? 'ok' : ''}><Icon name={p.opened.includes(id) ? 'check' : 'file'} size={16} /> {L('Read', 'اقرأ')} {d.number} — {t(d.title)}</li>;
        })}
        {needs.cards ? (
          <li className={p.cardsRead.length >= needs.cards ? 'ok' : ''}>
            <Icon name={p.cardsRead.length >= needs.cards ? 'check' : 'cards'} size={16} /> {L(`Examine at least ${needs.cards} evidence cards`, `افحص ${needs.cards} من كروت الأدلة على الأقل`)} ({Math.min(p.cardsRead.length, needs.cards)}/{needs.cards})
          </li>
        ) : null}
      </ul>
      <div className="row end">
        <button className="btn ghost" onClick={onClose}>{L('Not yet', 'ليس الآن')}</button>
        <button className="btn gold" disabled={!ready || sending} onClick={request}>
          {sending ? <span className="loader sm" /> : <Icon name="search" size={18} />} {t(doc.sealed!.request)}
        </button>
      </div>
    </Modal>
  );
}

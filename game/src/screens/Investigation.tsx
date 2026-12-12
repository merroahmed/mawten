import { useEffect, useState } from 'react';
import type { CaseData } from '../engine/types';
import { go } from '../engine/router';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { Icon, LangSwitch, SoundButton, type IconName } from '../ui/Controls';
import { PicView } from '../ui/Pic';
import DocViewer from '../ui/DocViewer';
import InfoCards from './InfoCards';
import Board from './Board';
import Suspects from './Suspects';

type Tab = 'file' | 'cards' | 'board' | 'suspects';

export default function Investigation({ c, tab }: { c: CaseData; tab: Tab }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const [openDoc, setOpenDoc] = useState<string | null>(null);

  const tabs: { id: Tab; icon: IconName; label: string; badge?: string }[] = [
    { id: 'file', icon: 'file', label: L('Case file', 'ملف القضية'), badge: `${p.opened.length}/${c.documents.length}` },
    { id: 'cards', icon: 'cards', label: L('Info cards', 'كروت المعلومات'), badge: `${p.cardsRead.length}/${c.infoCards.length}` },
    { id: 'board', icon: 'board', label: L('Board', 'سبورة التحقيق'), badge: p.board.items.length ? String(p.board.items.length) : undefined },
    { id: 'suspects', icon: 'suspects', label: L('Suspects', 'المشتبه فيهم') },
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
      </main>

      {openDoc && <DocViewer c={c} id={openDoc} onNavigate={setOpenDoc} onClose={() => setOpenDoc(null)} />}
    </div>
  );
}

function CaseFile({ c, onOpen }: { c: CaseData; onOpen: (id: string) => void }) {
  const { L, t, progress } = useStore();
  const p = progress(c.id);
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    // First visit after the story: doc 01 lands on the desk.
    if (!p.opened.length) setFresh(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const all = p.opened.length === c.documents.length;
  const victim = c.board.find((b) => b.id === 'p-victim');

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
          {victim?.pic && <PicView pic={victim.pic} fit="cover" focus="50% 20%" />}
          <span className="pin" />
          <span className="brief-caption">{L('Alexander Black · 58', 'ألكسندر بلاك · 58')}</span>
        </div>
        <div className="brief-text">
          <p className="eyebrow">{L('Your orders, Detective', 'مهمتك أيها المحقق')}</p>
          <h2>{L('Who killed Alexander Black — and how?', 'من قتل ألكسندر بلاك — وكيف؟')}</h2>
          <ol className="checklist">
            <li className={p.opened.length ? 'ok' : ''}>{L('Read the incident report and the victim\'s profile.', 'اقرأ تقرير البلاغ وملف الضحية.')}</li>
            <li className={['d03', 'd04', 'd05', 'd06'].every((x) => p.opened.includes(x)) ? 'ok' : ''}>{L('Study the scene, the body and the evidence.', 'افحص مسرح الجريمة والجثة والأدلة.')}</li>
            <li className={['d07', 'd08', 'd09', 'd10', 'd11', 'd12'].every((x) => p.opened.includes(x)) ? 'ok' : ''}>{L('Question the five suspects and the staff.', 'استجوب المشتبه فيهم الخمسة والطاقم.')}</li>
            <li className={['d13', 'd14', 'd15', 'd16'].every((x) => p.opened.includes(x)) ? 'ok' : ''}>{L('Check every story against the records.', 'طابق كل رواية مع السجلات.')}</li>
            <li className={p.board.links.length >= 3 ? 'ok' : ''}>{L('Connect the clues on the board.', 'اربط الخيوط على السبورة.')}</li>
            <li className={p.last ? 'ok' : ''}>{L('Name the killer.', 'سمِّ القاتل.')}</li>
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
            <button className="btn ghost" onClick={() => go({ name: 'case', caseId: c.id, tab: 'suspects' }, true)}>
              <Icon name="suspects" size={18} /> {L('Face the suspects', 'واجه المشتبه فيهم')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

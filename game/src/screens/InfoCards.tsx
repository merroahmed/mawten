import { useState } from 'react';
import type { CaseData, InfoCard } from '../engine/types';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { TICKETS } from '../assets';
import { Icon, Modal } from '../ui/Controls';
import { cropStyle, PicView } from '../ui/Pic';

export default function InfoCards({ c }: { c: CaseData }) {
  const { L, t, progress, update } = useStore();
  const p = progress(c.id);
  const [open, setOpen] = useState<InfoCard | null>(null);
  const [turn, setTurn] = useState(0);

  const show = (card: InfoCard) => {
    sfx.paper();
    setOpen(card);
    setTurn(0);
    update(c.id, (x) => (x.cardsRead.includes(card.id) ? x : { ...x, cardsRead: [...x.cardsRead, card.id] }));
  };

  return (
    <div className="cards-page">
      <header className="section-head">
        <p className="eyebrow">{c.cardsPage ? t(c.cardsPage.eyebrow) : L('Field guide', 'دليل الميدان')}</p>
        <h2>{c.cardsPage ? t(c.cardsPage.title) : L('Additional information cards', 'كروت المعلومات الإضافية')}</h2>
        <p className="muted">{c.cardsPage ? t(c.cardsPage.intro) : L('Methods and facts that help you read the file. They point the way — they never name the killer.', 'طرق وحقائق تساعدك على قراءة الملف. تدلّك على الطريق — لكنها لا تسمّي القاتل أبدًا.')}</p>
      </header>
      <div className="ticket-grid">
        {c.infoCards.map((card, i) => {
          const read = p.cardsRead.includes(card.id);
          return (
            <button key={card.id} className={`ticket ${read ? 'read' : ''}`} style={{ animationDelay: `${i * 60}ms` }} onClick={() => show(card)}>
              <span className="ticket-img" style={cropStyle(TICKETS[card.ticket % 4])} />
              <span className="ticket-body">
                <span className="ticket-no">{card.code ?? `#${String(i + 1).padStart(2, '0')}`}</span>
                <b>{t(card.title)}</b>
                <span>{t(card.teaser)}</span>
              </span>
              {read && <span className="ticket-read"><Icon name="check" size={14} /></span>}
            </button>
          );
        })}
      </div>

      {open && (
        <Modal onClose={() => setOpen(null)} className="ticket-modal" label={t(open.title)}>
          <div className="ticket-hero">
            <span className="ticket-img" style={cropStyle(TICKETS[open.ticket % 4])} />
            <span className="ticket-body">
              <span className="ticket-no">{open.code ?? `#${String(c.infoCards.indexOf(open) + 1).padStart(2, '0')}`}</span>
              <b>{t(open.title)}</b>
              <span>{t(open.teaser)}</span>
            </span>
          </div>
          {open.pic && (
            <figure className={`ticket-photo ${open.spin ? 'spin' : ''}`}>
              <div className="spin-stage" style={{ transform: `rotateY(${turn * 45}deg) rotate(${turn * 4}deg)` }}>
                <PicView pic={open.pic} fit="cover" />
              </div>
              {open.spin && (
                <div className="spin-ctl">
                  <button className="icon-btn sm" onClick={() => { sfx.page(); setTurn((x) => x - 1); }} aria-label={L('Turn left', 'أدِر لليسار')}>⟲</button>
                  <span className="muted small">{L('Turn it to look closer', 'أدِره لتفحصه')}</span>
                  <button className="icon-btn sm" onClick={() => { sfx.page(); setTurn((x) => x + 1); }} aria-label={L('Turn right', 'أدِر لليمين')}>⟳</button>
                </div>
              )}
            </figure>
          )}
          <div className="ticket-text">
            {open.body.map((b, i) => (
              <p key={i}>{t(b)}</p>
            ))}
          </div>
          <div className="viewer-nav">
            <button className="btn ghost sm" onClick={() => setOpen(null)}>
              <Icon name="close" size={16} /> {L('Close', 'إغلاق')}
            </button>
            {c.infoCards.indexOf(open) < c.infoCards.length - 1 && (
              <button className="btn gold sm" onClick={() => show(c.infoCards[c.infoCards.indexOf(open) + 1])}>
                {L('Next card', 'الكارت التالي')} <Icon name="next" size={16} />
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

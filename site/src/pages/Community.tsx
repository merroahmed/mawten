import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError } from '../lib/api';
import { ExplainButton } from '../components/SectionGuide';

interface Cfg { discord: { serverId: string | null; serverName: string | null; inviteUrl: string | null; widgetbot: boolean; widgetbotChannel: string | null } }

export const RULES: [string, string][] = [
  ['Be kind. No bullying, insults or hate.', 'خليك محترم. ممنوع التنمر والشتيمة والكراهية.'],
  ['Never share personal info: address, phone, school, passwords, photos of yourself.', 'متشاركش أي بيانات شخصية: العنوان، الموبايل، المدرسة، كلمات السر، أو صورك.'],
  ['Keep it safe for teens: no adult, violent or scary content.', 'خلي المحتوى مناسب للمراهقين: مفيش محتوى للكبار أو عنيف أو مخيف.'],
  ['No spam, ads or suspicious links.', 'ممنوع السبام والإعلانات والروابط المشبوهة.'],
  ['If someone makes you uncomfortable, report it — and tell a trusted adult.', 'لو حد ضايقك، بلّغ عنه — وقول لحد كبير بتثق فيه.'],
  ['Moderators can remove messages and members who break the rules.', 'المشرفين يقدروا يمسحوا الرسائل ويطردوا اللي يكسر القواعد.'],
];

export default function Community() {
  const { L, lang, toast } = useApp();
  const [cfg, setCfg] = useState<Cfg | null>(null);
  const [cat, setCat] = useState('bullying');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  useEffect(() => {
    if (!chatOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setChatOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [chatOpen]);
  useEffect(() => {
    api<Cfg>('/community/config').then(setCfg);
  }, []);
  const d = cfg?.discord;
  const theme = 'dark';

  const report = async () => {
    try {
      await api('/community/report', { body: { category: cat, details } });
      setSent(true);
      setDetails('');
    } catch (e) {
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  return (
    <div className="page">
      {chatOpen && d?.widgetbot && d.serverId && createPortal(
        <div className="chat-overlay" role="dialog" aria-modal="true" aria-label={L('Community chat', 'شات المجتمع')}>
          <div className="chat-overlay-bar">
            <strong>💬 {d.serverName || L('Community chat', 'شات المجتمع')}</strong>
            <button className="btn ghost sm" onClick={() => setChatOpen(false)} autoFocus>✕ {L('Close', 'اقفل')}</button>
          </div>
          <iframe className="chat-overlay-frame" title={L('Community chat', 'شات المجتمع')} src={`https://e.widgetbot.io/channels/${d.serverId}${d.widgetbotChannel ? `/${d.widgetbotChannel}` : ''}`} allow="clipboard-write; fullscreen" />
        </div>,
        document.body,
      )}
      <header className="page-head">
        <h1>{L('Community', 'المجتمع')}</h1>
        <p className="lead">{L('Learn together, ask for help and share your projects on the MAWTEN Discord.', 'اتعلموا سوا، اطلب مساعدة، وشارك مشاريعك على ديسكورد موطن.')}</p>
        <ExplainButton section="community" />
      </header>

      <div className="two-col wide-first">
        <section className="card glass chat-card">
          {!cfg ? <span className="spinner" /> : d?.serverId ? (
            <>
              {d.widgetbot && (
                // The group chat, right on the page: everyone sees the same messages and can reply to each other.
                <div className="chat-inline">
                  <div className="row-between">
                    <h2>💬 {L('Community chat', 'شات المجتمع')}</h2>
                    <button className="btn ghost sm" onClick={() => setChatOpen(true)}>⤢ {L('Full screen', 'ملء الشاشة')}</button>
                  </div>
                  <p className="muted small">{L('Write and reply to everyone right here, without opening Discord.', 'اكتب ورد على الكل من هنا، من غير ما تفتح ديسكورد.')}</p>
                  {!chatOpen && (
                    <iframe className="chat-inline-frame discord-embed" title={L('Community chat', 'شات المجتمع')} src={`https://e.widgetbot.io/channels/${d.serverId}${d.widgetbotChannel ? `/${d.widgetbotChannel}` : ''}`} allow="clipboard-write; fullscreen" />
                  )}
                </div>
              )}
              <h2 className="discord-head">{L('MAWTEN on Discord', 'موطن على ديسكورد')}</h2>
              <iframe className="discord-widget" title="Discord" src={`https://discord.com/widget?id=${d.serverId}&theme=${theme}`} sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts" />
            </>
          ) : (
            <div className="empty-state">
              <span aria-hidden>💬</span>
              <p>{L('The MAWTEN Discord server is not connected yet.', 'سيرفر ديسكورد بتاع موطن لسه متوصّلش.')}</p>
              <p className="muted small">{L('The site admin needs to add the server details. Until then, the rules and reporting below already work.', 'أدمن الموقع محتاج يضيف بيانات السيرفر. لحد ده ما يحصل، القواعد والإبلاغ تحت شغالين.')}</p>
            </div>
          )}
          {d?.inviteUrl && (
            <div className="row">
              <a className="btn gold" href={d.inviteUrl} target="_blank" rel="noopener noreferrer">{L('Join the Discord', 'ادخل ديسكورد')} ↗</a>
              <small className="muted">{L('Discord requires users to be 13 or older.', 'ديسكورد بيشترط إن سنك 13 سنة أو أكتر.')}</small>
            </div>
          )}
        </section>

        <div className="stack">
          <section className="card glass">
            <h2>{L('Community rules', 'قواعد المجتمع')}</h2>
            <ol className="rules">{RULES.map(([en, ar]) => <li key={en}>{lang === 'ar' ? ar : en}</li>)}</ol>
          </section>
          <section className="card glass">
            <h2>{L('Report a problem', 'بلّغ عن مشكلة')}</h2>
            {sent ? (
              <p>{L('Thank you. The MAWTEN team will review your report.', 'شكرًا. فريق موطن هيراجع البلاغ.')} <button className="btn link" onClick={() => setSent(false)}>{L('Send another', 'بلاغ تاني')}</button></p>
            ) : (
              <form className="form" onSubmit={(e) => { e.preventDefault(); report(); }}>
                <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label={L('Type', 'النوع')}>
                  <option value="bullying">{L('Bullying or harassment', 'تنمر أو مضايقة')}</option>
                  <option value="inappropriate">{L('Inappropriate content', 'محتوى غير مناسب')}</option>
                  <option value="personal_info">{L('Someone sharing personal info', 'حد بينشر بيانات شخصية')}</option>
                  <option value="danger">{L('Someone may be in danger', 'حد ممكن يكون في خطر')}</option>
                  <option value="spam">{L('Spam or scam', 'سبام أو نصب')}</option>
                  <option value="other">{L('Something else', 'حاجة تانية')}</option>
                </select>
                <textarea required minLength={10} maxLength={3000} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={L('What happened? Include the Discord username and channel if you can.', 'إيه اللي حصل؟ اكتب اسم المستخدم والقناة على ديسكورد لو تقدر.')} />
                <button className="btn gold sm" disabled={details.trim().length < 10}>{L('Send report', 'ابعت البلاغ')}</button>
                <p className="muted small">{L('If you are in danger right now, contact a trusted adult or local emergency services.', 'لو إنت في خطر دلوقتي، كلّم حد كبير بتثق فيه أو الطوارئ.')}</p>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

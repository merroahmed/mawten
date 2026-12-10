import { useState } from 'react';
import { useApp } from '../lib/app';

const KEY = 'mawten.analytics';
export const analyticsAllowed = () => {
  const dnt = (navigator as any).doNotTrack === '1' || (window as any).doNotTrack === '1' || (navigator as any).globalPrivacyControl;
  return !dnt && localStorage.getItem(KEY) === 'yes';
};

/** Asks once whether anonymous visit counting is OK. No answer = no counting. */
export default function ConsentBar() {
  const { L } = useApp();
  const [answered, setAnswered] = useState(() => !!localStorage.getItem(KEY));
  const dnt = (navigator as any).doNotTrack === '1' || (navigator as any).globalPrivacyControl;
  if (answered || dnt) return null;
  const set = (v: 'yes' | 'no') => {
    localStorage.setItem(KEY, v);
    setAnswered(true);
  };
  return (
    <div className="consent glass" role="dialog" aria-label={L('Privacy', 'الخصوصية')}>
      <p>
        {L(
          'May we count visits anonymously to improve MAWTEN? No IP addresses, no ads, no third parties.',
          'تسمح لنا نحسب الزيارات بشكل مجهول عشان نحسّن موطن؟ من غير عناوين IP ولا إعلانات ولا أطراف خارجية.',
        )}
      </p>
      <div>
        <button className="btn gold sm" onClick={() => set('yes')}>{L('Allow', 'موافق')}</button>
        <button className="btn ghost sm" onClick={() => set('no')}>{L('No thanks', 'لا، شكرًا')}</button>
      </div>
    </div>
  );
}

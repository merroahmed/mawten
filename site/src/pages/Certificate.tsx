import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api, type Bi } from '../lib/api';
import LangSwitch from '../components/LangSwitch';

interface Cert { code: string; kind: string; title: Bi; score: number | null; stars: number; issuedAt: number; revoked: boolean; name: string }

/** A printable certificate. "Download" uses the browser's Save as PDF. Also works as a public verification page. */
export default function CertificatePage() {
  const { code } = useParams();
  const { L, t, lang, user } = useApp();
  const [c, setC] = useState<Cert | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    api<{ certificate: Cert }>(`/certificates/${code}`).then((r) => setC(r.certificate)).catch(() => setMissing(true));
  }, [code]);

  if (missing) return <div className="cert-page"><p>{L('Certificate not found.', 'الشهادة دي مش موجودة.')}</p></div>;
  if (!c) return <div className="cert-page"><span className="spinner" /></div>;
  const date = new Date(c.issuedAt).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="cert-page">
      <div className="cert-tools no-print">
        <Link className="btn ghost sm" to={user ? '/app/achievements' : '/'}>← {L('Back', 'رجوع')}</Link>
        <LangSwitch />
        <button className="btn gold sm" onClick={() => window.print()}>{L('Download / print (PDF)', 'تحميل / طباعة (PDF)')}</button>
      </div>
      {c.revoked && <p className="note no-print">{L('This certificate was revoked.', 'الشهادة دي اتلغت.')}</p>}
      <article className="certificate">
        <div className="cert-border">
          <div className="cert-logo"><span>موطن</span><small>MAWTEN</small></div>
          <p className="cert-kicker">{L('Certificate of completion', 'شهادة إتمام')}</p>
          <p>{L('This certifies that', 'نشهد بأن')}</p>
          <h1 className="cert-name">{c.name || L('MAWTEN learner', 'متعلم في موطن')}</h1>
          <p>{c.kind === 'game' ? L('successfully solved', 'نجح في حل') : L('has completed the learning journey', 'أتمّ رحلة التعلم')}</p>
          <h2 className="cert-title">{t(c.title)}</h2>
          <p className="cert-stars" aria-label={`${c.stars} ${L('stars', 'نجوم')}`}>{'★'.repeat(c.stars)}{'☆'.repeat(Math.max(0, 3 - c.stars))}{c.score != null ? ` · ${c.score}/100` : ''}</p>
          <div className="cert-foot">
            <div><small>{L('Date', 'التاريخ')}</small><b>{date}</b></div>
            <div><small>{L('Verification code', 'كود التحقق')}</small><b dir="ltr">{c.code}</b></div>
          </div>
        </div>
      </article>
    </div>
  );
}

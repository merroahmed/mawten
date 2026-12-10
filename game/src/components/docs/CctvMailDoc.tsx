import { useRef, useState } from 'react';
import { useGame } from '../../engine/store';
import { sfx } from '../../engine/sound';
import Fact from '../Fact';
import Modal from '../Modal';
import { Portrait } from './SuspectsDoc';
import { useContent } from './useContent';
import type { CaseContent } from '../../cases/case001/content';

type Cam = CaseContent['cameras'][number];

function Figure({ x, y, s = 1, folder, tablet }: { x: number; y: number; s?: number; folder?: boolean; tablet?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#0d1416">
      <circle cx="0" cy="-58" r="7" />
      <path d="M-9 -50 Q0 -54 9 -50 L11 -20 L7 -20 L6 0 L1 0 L0 -18 L-1 0 L-6 0 L-7 -20 L-11 -20 Z" />
      <path d="M-11 -10 Q0 -6 11 -10 L9 -22 L-9 -22 Z" opacity=".9" />
      {folder && <rect x="8" y="-38" width="9" height="12" fill="#2c3a3c" stroke="#566" strokeWidth=".6" />}
      {tablet && <rect x="-17" y="-40" width="8" height="11" rx="1" fill="#24363a" stroke="#6a8" strokeWidth=".5" />}
    </g>
  );
}

export function CamScene({ cam }: { cam: string }) {
  return (
    <svg viewBox="0 0 320 200" className="cam-svg" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill="#1d2a2c" />
      {cam === 'cam1' && (
        <>
          <path d="M0 0 L120 70 L200 70 L320 0 Z" fill="#26383a" />
          <path d="M0 200 L120 120 L200 120 L320 200 Z" fill="#33484a" />
          <rect x="120" y="70" width="80" height="50" fill="#152022" />
          {[30, 70].map((x) => (
            <path key={x} d={`M${x} ${200 - x * 0.55} L${x} ${x * 0.55 + 20} L${x + 22} ${x * 0.55 + 30} L${x + 22} ${200 - x * 0.55 - 14} Z`} fill="#1a2628" stroke="#456" strokeWidth=".6" />
          ))}
          <path d="M268 40 L268 170 L248 160 L248 50 Z" fill="#1a2628" stroke="#456" strokeWidth=".6" />
          <text x="150" y="66" fill="#7fa" fontSize="6" fontFamily="monospace" opacity=".6">DEVELOPMENT DEPT →</text>
          {[60, 140, 220, 300].map((x) => <line key={x} x1={x - 40} y1="6" x2={x - 20} y2="12" stroke="#cfe" strokeWidth="2" opacity=".5" />)}
          <Figure x={178} y={150} s={1.15} folder tablet />
        </>
      )}
      {cam === 'cam2' && (
        <>
          <rect x="0" y="140" width="320" height="60" fill="#2e4244" />
          <rect x="90" y="20" width="120" height="132" fill="#101a1b" stroke="#4d6466" strokeWidth="4" />
          <rect x="140" y="8" width="20" height="9" fill="#304446" />
          <text x="143" y="15" fill="#9cb" fontSize="6" fontFamily="monospace">D-04</text>
          <path d="M210 24 L250 34 L250 150 L210 152 Z" fill="#203234" stroke="#4d6466" strokeWidth="1" />
          <Figure x={180} y={160} s={1.4} folder />
          {/* trolley, partially out of frame */}
          <g>
            <rect x="262" y="128" width="70" height="6" fill="#55696b" />
            <rect x="262" y="150" width="70" height="4" fill="#45595b" />
            <line x1="266" y1="134" x2="266" y2="150" stroke="#55696b" strokeWidth="3" />
            <circle cx="270" cy="160" r="5" fill="#0c1314" />
            <rect x="270" y="104" width="50" height="24" rx="3" fill="#7d8f90" className="blurred" />
          </g>
        </>
      )}
      {cam === 'cam3' && (
        <>
          <path d="M0 0 L320 0 L320 200 L0 200 Z" fill="#192526" />
          <path d="M0 200 L60 130 L320 130 L320 200 Z" fill="#283a3c" />
          <rect x="190" y="40" width="70" height="92" fill="#0f191a" stroke="#4d6466" strokeWidth="3" />
          <rect x="207" y="28" width="36" height="10" fill="#304446" />
          <text x="214" y="36" fill="#9cb" fontSize="7" fontFamily="monospace">S-02</text>
          <rect x="250" y="84" width="4" height="8" fill="#6a8" opacity=".7" />
          <path d="M0 0 L60 0 L60 200 L0 200 Z" fill="#000" opacity=".55" />
          <Figure x={150} y={150} s={1.05} folder />
          <ellipse cx="160" cy="70" rx="170" ry="120" fill="url(#vig3)" />
          <defs>
            <radialGradient id="vig3">
              <stop offset=".55" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".7" />
            </radialGradient>
          </defs>
        </>
      )}
    </svg>
  );
}

function CamViewer({ cam, onClose }: { cam: Cam; onClose: () => void }) {
  const { s, set, L } = useGame();
  const [z, setZ] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const key = `cam:${cam.id}`;
  return (
    <Modal title={`${cam.camId} · ${cam.location}`} onClose={onClose} wide className="cam-modal">
      <div className="cam-viewer">
        <div
          className="cam-stage"
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
          }}
          onPointerMove={(e) => {
            if (!drag.current || z === 1) return;
            setPan({ x: drag.current.px + (e.clientX - drag.current.x) / z, y: drag.current.py + (e.clientY - drag.current.y) / z });
          }}
          onPointerUp={() => (drag.current = null)}
          onWheel={(e) => setZ((v) => Math.min(4, Math.max(1, +(v - e.deltaY * 0.002).toFixed(2))))}
          style={{ cursor: z > 1 ? 'grab' : 'zoom-in' }}
        >
          <div className="cam-img" style={{ transform: `scale(${z}) translate(${pan.x}px, ${pan.y}px)` }}>
            <CamScene cam={cam.id} />
          </div>
          <div className="cam-overlay">
            <span className="rec">● REC</span>
            <span>{cam.camId}</span>
            <span className="ts">{cam.stamp}</span>
            <span className="fic">{L('FICTIONAL RECONSTRUCTION', 'إعادة بناء خيالية')}</span>
          </div>
          <div className="scan" />
        </div>
        <div className="cam-controls">
          <label>
            {L('Zoom', 'التكبير')}
            <input type="range" min={1} max={4} step={0.1} value={z} onChange={(e) => setZ(+e.target.value)} aria-label={L('Zoom level', 'مستوى التكبير')} />
            <b>{z.toFixed(1)}×</b>
          </label>
          <button className="btn-ghost sm" onClick={() => { setZ(1); setPan({ x: 0, y: 0 }); }}>{L('Reset view', 'إعادة الضبط')}</button>
        </div>
        <div className="cam-info">
          <dl>
            <div><dt>{L('Camera ID', 'رقم الكاميرا')}</dt><dd>{cam.camId}</dd></div>
            <div><dt>{L('Timestamp', 'الوقت')}</dt><dd>{cam.timestamp}</dd></div>
            <div><dt>{L('Location', 'الموقع')}</dt><dd>{cam.location}</dd></div>
          </dl>
          <div className="cam-obs">
            <span className="obs-label">{L('Observation', 'الملاحظة')}</span>
            <Fact id={cam.ev}>{cam.observation}</Fact>
          </div>
          <label className="notes">
            <span>{L('Evidence annotation', 'تعليقك على الدليل')}</span>
            <textarea rows={3} value={s.notes[key] ?? ''} onChange={(e) => set((p) => ({ ...p, notes: { ...p.notes, [key]: e.target.value } }))} placeholder={L("What can — and can't — this image prove?", 'ما الذي تثبته هذه الصورة — وما الذي لا تثبته؟')} />
          </label>
        </div>
      </div>
    </Modal>
  );
}

const senderAvatar: Record<string, string> = { 'Sarah Kamel': 'sarah', 'Omar Nabil': 'omar', 'سارة كامل': 'sarah', 'عمر نبيل': 'omar' };

export default function CctvMailDoc() {
  const { c, s, L } = useGame();
  const { cameras, emails } = useContent();
  const [part, setPart] = useState<'cctv' | 'mail'>('cctv');
  const [cam, setCam] = useState<Cam | null>(null);
  const [mail, setMail] = useState<number | null>(null);

  const avatarFor = (name: string) => {
    const id = senderAvatar[name];
    const sp = c.suspects.find((x) => x.id === id);
    return sp ? <Portrait p={sp.portrait} size={44} /> : <div className="dept-av">{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>;
  };

  return (
    <div className="cctv-mail">
      <div className="part-switch" role="tablist">
        <button role="tab" aria-selected={part === 'cctv'} className={part === 'cctv' ? 'on' : ''} onClick={() => { sfx.click(); setPart('cctv'); }}>
          {L('Part A · CCTV Still Images', 'الجزء أ · صور كاميرات المراقبة')}
        </button>
        <button role="tab" aria-selected={part === 'mail'} className={part === 'mail' ? 'on' : ''} onClick={() => { sfx.click(); setPart('mail'); }}>
          {L('Part B · Internal Emails', 'الجزء ب · الرسائل الداخلية')}
        </button>
      </div>

      {part === 'cctv' && (
        <div className="cctv-wall">
          <p className="wall-note">{L('Surveillance stills — Sunday, 14 June 2026. Images are fictional reconstructions created for this fictional case.', 'صور المراقبة — الأحد 14 يونيو 2026. الصور إعادة بناء خيالية أُعدّت لهذه القضية الخيالية.')}</p>
          <div className="monitors">
            {cameras.map((cm) => (
              <button key={cm.id} className={`monitor ${s.marked.includes(cm.ev) ? 'marked' : ''}`} onClick={() => { sfx.click(); setCam(cm); }} aria-label={`${L('Inspect', 'افحص')} ${cm.camId}، ${cm.location}، ${cm.timestamp}`}>
                <div className="screen">
                  <CamScene cam={cm.id} />
                  <div className="cam-overlay">
                    <span className="rec">● REC</span>
                    <span>{cm.camId}</span>
                    <span className="ts">{cm.stamp}</span>
                  </div>
                  <div className="scan" />
                </div>
                <div className="mon-label">
                  <b>{cm.location}</b>
                  <span>{cm.timestamp} · {L('click to inspect', 'اضغط للفحص')}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {part === 'mail' && (
        <div className="mailboard">
          <div className="mb-clip" aria-hidden>
            <span>{L('MAIL', 'البريد')}</span>
          </div>
          <div className="mb-frame">
            {mail === null ? (
              <ul className="mb-list">
                {emails.map((m, i) => (
                  <li key={m.id}>
                    <button className={`mb-row ${s.marked.includes(m.ev) ? 'marked' : ''}`} onClick={() => { sfx.paper(); setMail(i); }}>
                      <span className="mb-av">{avatarFor(m.from)}</span>
                      <span className="mb-main">
                        <span className="mb-from">{m.from.toUpperCase()}</span>
                        <span className="mb-subj">{m.subject}</span>
                      </span>
                      <span className="mb-meta">
                        <span className="mb-label">{L('TO', 'إلى')}</span> {m.to}
                        <span className="mb-date">{m.date}</span>
                      </span>
                      <span className="postmark" aria-hidden>
                        <svg viewBox="0 0 120 40"><path d="M0 10 Q15 4 30 10 T60 10 T90 10 T120 10 M0 20 Q15 14 30 20 T60 20 T90 20 T120 20 M0 30 Q15 24 30 30 T60 30 T90 30 T120 30" stroke="currentColor" fill="none" /></svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <MailSheet i={mail} emails={emails} onBack={() => setMail(null)} onGo={(n) => { sfx.paper(); setMail(n); }} />
            )}
          </div>
          <div className="mb-foot">
            <button className="mb-btn" disabled={mail === null} onClick={() => setMail(null)}>{L('‹ INBOX', '› صندوق الوارد')}</button>
            <span>{emails.length} {L('MESSAGES · NOVA TECH INTERNAL MAIL', 'رسائل · البريد الداخلي لنوفا تك')}</span>
          </div>
        </div>
      )}
      {cam && <CamViewer cam={cam} onClose={() => setCam(null)} />}
    </div>
  );
}

function MailSheet({ i, emails, onBack, onGo }: { i: number; emails: CaseContent['emails']; onBack: () => void; onGo: (n: number) => void }) {
  const { L } = useGame();
  const m = emails[i];
  return (
    <article className="paper paper-telegram mail-sheet">
      <div className="tg-top">
        <div className="tg-left">
          <small>{L('Mailbox', 'صندوق البريد')}</small>
          <span className="hand">{L('Internal', 'داخلي')}</span>
          <small>{L('RECEIVED', 'وارد')}</small>
        </div>
        <div className="tg-center">
          <h1>{L('INTERNAL EMAIL', 'رسالة داخلية')}</h1>
          <p>{L('Message exported from the NOVA TECH corporate mail system for Case NT-001.', 'رسالة مستخرجة من نظام البريد المؤسسي لنوفا تك للقضية NT-001.')}</p>
        </div>
        <div className="tg-right">
          <span className="tg-no">№ <span className="hand">0{i + 1}</span></span>
          <small>{L('EXHIBIT', 'مستند إثبات')}</small>
        </div>
      </div>
      <div className="mail-fields">
        <label><span>{L('FROM:', 'من:')}</span><b>{m.from}</b></label>
        <label><span>{L('TO:', 'إلى:')}</span><b>{m.to}</b></label>
        <label><span>{L('SENT:', 'أُرسلت:')}</span><b>{m.date}</b></label>
        <label><span>{L('SUBJECT:', 'الموضوع:')}</span><b>{m.subject}</b></label>
      </div>
      <div className="tg-body mail-body">
        <Fact id={m.ev} block>
          {m.body.map((p) => (
            <p key={p} className="ruled">{L('“', '«')}{p}{L('”', '»')}</p>
          ))}
        </Fact>
      </div>
      <div className="mail-nav">
        <button className="btn-ghost sm" onClick={onBack}>{L('‹ Back to inbox', '› العودة للوارد')}</button>
        <span>
          <button className="btn-ghost sm" disabled={i === 0} onClick={() => onGo(i - 1)}>{L('‹ Prev', '› السابق')}</button>{' '}
          <button className="btn-ghost sm" disabled={i === emails.length - 1} onClick={() => onGo(i + 1)}>{L('Next ›', 'التالي ‹')}</button>
        </span>
      </div>
      <div className="tg-strip">
        <b>E{i + 1}</b>
        <span>{L('NT-MAIL · Printed copy of an electronic message.', 'NT-MAIL · نسخة مطبوعة من رسالة إلكترونية.')}</span>
      </div>
    </article>
  );
}

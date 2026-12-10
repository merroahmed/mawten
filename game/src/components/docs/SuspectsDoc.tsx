import { useState } from 'react';
import { useGame } from '../../engine/store';
import type { Suspect } from '../../engine/types';
import Fact from '../Fact';
import { sfx } from '../../engine/sound';

export function Portrait({ p, size = 120 }: { p: Suspect['portrait']; size?: number }) {
  return (
    <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} aria-hidden className="portrait-svg">
      <defs>
        <linearGradient id={`bg-${p.shirt}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f9aa3" />
          <stop offset="1" stopColor="#5d6870" />
        </linearGradient>
      </defs>
      <rect width="120" height="140" fill={`url(#bg-${p.shirt})`} />
      {/* height chart lines */}
      {[20, 40, 60, 80, 100, 120].map((y) => (
        <line key={y} x1="0" x2="120" y1={y} y2={y} stroke="#ffffff22" />
      ))}
      {p.hairStyle === 'long' && <path d="M30 60 Q28 30 60 26 Q92 30 90 60 L94 110 L26 110 Z" fill={p.hair} />}
      <path d="M18 140 Q20 104 60 100 Q100 104 102 140 Z" fill={p.shirt} />
      <path d="M50 100 L60 114 L70 100 Z" fill="#e9e4da" />
      <rect x="52" y="82" width="16" height="20" fill={p.skin} />
      <ellipse cx="60" cy="62" rx="24" ry="28" fill={p.skin} />
      {p.hairStyle === 'short' && <path d="M36 58 Q34 32 60 32 Q86 32 84 58 Q80 44 60 44 Q42 44 36 58 Z" fill={p.hair} />}
      {p.hairStyle === 'long' && <path d="M36 60 Q36 34 60 34 Q84 34 84 60 Q76 44 60 46 Q44 44 36 60 Z" fill={p.hair} />}
      {p.hairStyle === 'cap' && (
        <>
          <path d="M34 54 Q36 30 60 30 Q84 30 86 54 Z" fill="#1f2b3d" />
          <rect x="30" y="50" width="62" height="7" rx="3" fill="#16202e" />
          <circle cx="60" cy="42" r="4" fill="#c8a55a" />
        </>
      )}
      <ellipse cx="51" cy="64" rx="2.6" ry="2.2" fill="#2a2320" />
      <ellipse cx="69" cy="64" rx="2.6" ry="2.2" fill="#2a2320" />
      <path d="M53 78 Q60 81 67 78" stroke="#7a4a3a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="0" y="126" width="120" height="14" fill="#0008" />
    </svg>
  );
}

export default function SuspectsDoc() {
  const { c, L } = useGame();
  const [i, setI] = useState(0);
  const sp = c.suspects[i];
  const stmtEv = `ev-${sp.id}-stmt`;
  return (
    <div className="suspects">
      <div className="sus-tabs" role="tablist" aria-label={L('Suspects', 'المشتبه بهم')}>
        {c.suspects.map((x, n) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={n === i}
            className={`sus-tab ${n === i ? 'on' : ''}`}
            onClick={() => {
              sfx.paper();
              setI(n);
            }}
          >
            <Portrait p={x.portrait} size={46} />
            <span>
              <b>{L('Suspect', 'مشتبه به')} 0{n + 1}</b>
              {x.name}
            </span>
          </button>
        ))}
      </div>
      <article className="paper paper-dossier" key={sp.id} role="tabpanel" aria-label={sp.name}>
        <div className="dossier-head">
          <span>{L('PERSONNEL FILE · SUSPECT', 'ملف شخصي · مشتبه به')} 0{i + 1}</span>
          <span>NT-001 / SF</span>
        </div>
        <div className="dossier-grid">
          <div className="polaroid">
            <div className="paperclip" aria-hidden />
            <Portrait p={sp.portrait} size={150} />
            <div className="pol-name">{sp.name.toUpperCase()}</div>
            <div className="pol-sub">{L('ILLUSTRATION · FICTIONAL', 'رسم توضيحي · خيالي')}</div>
          </div>
          <dl className="dossier-fields">
            <div><dt>{L('Full name', 'الاسم الكامل')}</dt><dd>{sp.name}</dd></div>
            <div><dt>{L('Position', 'الوظيفة')}</dt><dd>{sp.position}</dd></div>
            <div><dt>{L('Department', 'القسم')}</dt><dd>{sp.department}</dd></div>
            <div><dt>{L('Access authorization', 'صلاحية الدخول')}</dt><dd>{sp.access}</dd></div>
            <div><dt>{L('Interview timestamp', 'وقت المقابلة')}</dt><dd>{sp.statementTime}</dd></div>
          </dl>
        </div>
        <h2 className="sect">{L('OFFICIAL STATEMENT', 'الإفادة الرسمية')}</h2>
        <Fact id={stmtEv} block>
          <blockquote className="statement typed">
            {sp.statement.map((p) => (
              <p key={p}>{L('“', '«')}{p}{L('”', '»')}</p>
            ))}
          </blockquote>
        </Fact>
        <div className="sign-row">
          <div className="sign">
            <span className="sig hand">{sp.name}</span>
            <span className="sig-line">{L('Signature of interviewee', 'توقيع صاحب الإفادة')}</span>
          </div>
          <div className="sign">
            <span className="sig hand">{L('Int. Security', 'الأمن الداخلي')}</span>
            <span className="sig-line">{L('Interviewing officer', 'المحقق المسؤول')} · {sp.statementTime}</span>
          </div>
        </div>
        <div className="page-foot">
          <span>FORM SF-0{i + 1}</span>
          <span>{L('NOVA TECH CORPORATION · CONFIDENTIAL', 'شركة نوفا تك · سري')}</span>
          <span>{L('Page', 'صفحة')} {i + 1} / {c.suspects.length}</span>
        </div>
      </article>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';
import Companion, { companions } from './Companion';
import DocViewer from './DocViewer';
import EvidenceBoard from './EvidenceBoard';
import TimelineBuilder from './TimelineBuilder';
import FinalReport from './FinalReport';
import Settings from './Settings';
import LangToggle from './LangToggle';

export type View = { kind: 'home' } | { kind: 'doc'; id: string } | { kind: 'board' } | { kind: 'timeline' } | { kind: 'report' };

export default function Room({ onShowResult }: { onShowResult: () => void }) {
  const { c, s, set, stage, progress, toasts, L } = useGame();
  const [view, setView] = useState<View>({ kind: 'home' });
  const [pane, setPane] = useState<'files' | 'work' | 'ally'>('work');
  const [settings, setSettings] = useState(false);

  const openDoc = (id: string) => {
    const d = c.documents.find((x) => x.id === id)!;
    if (d.unlockStage > stage && !s.opened.includes(id)) {
      sfx.error();
      return;
    }
    sfx.paper();
    set((p) => (p.opened.includes(id) ? p : { ...p, opened: [...p.opened, id] }));
    setView(d.template === 'timeline' ? { kind: 'timeline' } : { kind: 'doc', id });
    setPane('work');
  };

  // let other components request navigation
  useEffect(() => {
    const h = (e: Event) => {
      const v = (e as CustomEvent<View>).detail;
      if (v.kind === 'doc') openDoc(v.id);
      else {
        setView(v);
        setPane('work');
      }
    };
    window.addEventListener('nav', h);
    return () => window.removeEventListener('nav', h);
  });

  const stageInfo = c.stages[Math.min(stage, c.stages.length - 1)];
  const xp = s.result ? s.result.total : 0;
  const stars = s.result ? s.result.stars : 0;
  const status = stage >= 5 ? L('CLOSED', 'مغلقة') : stage === 4 ? L('REPORT PENDING', 'بانتظار التقرير') : L('OPEN · ACTIVE', 'مفتوحة · نشطة');
  const companion = companions.find((x) => x.id === s.companionId) ?? companions[0];

  const tabs: { v: View; label: string; locked?: boolean; icon: string }[] = [
    { v: { kind: 'home' }, label: L('Desk', 'المكتب'), icon: '◈' },
    { v: { kind: 'board' }, label: L('Evidence Board', 'لوحة الأدلة'), icon: '⌖' },
    { v: { kind: 'timeline' }, label: L('Timeline', 'الخط الزمني'), icon: '⟿' },
    { v: { kind: 'report' }, label: L('Final Report', 'التقرير النهائي'), icon: '✎', locked: stage < 4 },
  ];

  return (
    <div className="room" data-pane={pane}>
      <div className="room-bg" />
      <header className="case-header">
        <div className="ch-brand">
          <span className="ch-logo">M</span>
          <div>
            <div className="ch-kicker">{L('MAWTEN · Detective Academy', 'موطن · أكاديمية المحققين')}</div>
            <div className="ch-case">
              <span className="ch-id">{L('CASE', 'القضية')} {c.caseNumber}</span> {c.title}
            </div>
          </div>
        </div>
        <div className="ch-status">
          <div className="ch-field">
            <span>{L('Status', 'الحالة')}</span>
            <b className={stage >= 5 ? 'st-closed' : 'st-open'}>{status}</b>
          </div>
          <div className="ch-field ch-stage">
            <span>{L('Stage', 'المرحلة')} {Math.min(stage + 1, 5)} / 5</span>
            <b>{stage >= 5 ? L('Case Closed', 'القضية مغلقة') : stageInfo.title}</b>
          </div>
          <div className="ch-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={L('Investigation progress', 'تقدم التحقيق')}>
            <div className="chp-track">
              <div className="chp-fill" style={{ width: `${progress}%` }} />
            </div>
            <span>{progress}%</span>
          </div>
          <div className="ch-field ch-xp">
            <span>XP</span>
            <b>{xp} / 100</b>
          </div>
          <div className="ch-stars" aria-label={L(`${stars} of 3 stars`, `${stars} من 3 نجوم`)}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < stars ? 'on' : ''}>★</span>
            ))}
          </div>
        </div>
        <div className="ch-actions">
          <LangToggle />
          <button className="icon-btn" onClick={() => set((p) => ({ ...p, muted: !p.muted }))} aria-label={s.muted ? L('Unmute sound', 'تشغيل الصوت') : L('Mute sound', 'كتم الصوت')} title={s.muted ? L('Unmute', 'تشغيل الصوت') : L('Mute', 'كتم الصوت')}>
            {s.muted ? '🔇' : '🔊'}
          </button>
          <button className="icon-btn" onClick={() => setSettings(true)} aria-label={L('Settings', 'الإعدادات')} title={L('Settings', 'الإعدادات')}>⚙</button>
        </div>
      </header>

      <aside className="archive" aria-label={L('Documents archive', 'أرشيف المستندات')}>
        <div className="panel-title">
          <span>{L('Case Archive', 'أرشيف القضية')}</span>
          <small>{s.opened.length}/{c.documents.length} {L('examined', 'تم فحصها')}</small>
        </div>
        <ul className="doc-list">
          {c.documents.map((d) => {
            const locked = d.unlockStage > stage && !s.opened.includes(d.id);
            const active = (view.kind === 'doc' && view.id === d.id) || (d.template === 'timeline' && view.kind === 'timeline');
            const seen = s.opened.includes(d.id);
            return (
              <li key={d.id}>
                <button
                  className={`doc-tab ${locked ? 'locked' : ''} ${active ? 'active' : ''} ${seen ? 'seen' : ''}`}
                  onClick={() => openDoc(d.id)}
                  aria-disabled={locked}
                  title={locked ? L('Locked — progress the investigation to release this file', 'مقفل — تقدّم في التحقيق للإفراج عن هذا الملف') : d.title}
                >
                  <span className="dt-num">{d.number}</span>
                  <span className="dt-body">
                    <span className="dt-title">{d.title}</span>
                    <span className="dt-tag">{locked ? L('RESTRICTED', 'محظور') : d.tagline}</span>
                  </span>
                  <span className="dt-state" aria-hidden>{locked ? '🔒' : seen ? '✓' : '•'}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="objective">
          <div className="obj-label">{L('Current objective', 'المهمة الحالية')}</div>
          <p>{stage >= 5 ? L('Case closed. Review your results.', 'القضية مغلقة. راجع نتيجتك.') : stageInfo.objective}</p>
          {stage >= 5 && (
            <button className="btn-gold sm" onClick={onShowResult}>{L('View results', 'عرض النتيجة')}</button>
          )}
        </div>
      </aside>

      <main className="workspace">
        <nav className="ws-tabs" aria-label={L('Workspace', 'مساحة العمل')}>
          {tabs.map((t) => {
            const active = t.v.kind === view.kind;
            return (
              <button
                key={t.label}
                className={`ws-tab ${active ? 'active' : ''}`}
                onClick={() => {
                  if (t.locked) return sfx.error();
                  sfx.click();
                  setView(t.v);
                }}
                aria-disabled={t.locked}
                aria-current={active ? 'page' : undefined}
              >
                <span aria-hidden>{t.locked ? '🔒' : t.icon}</span> {t.label}
              </button>
            );
          })}
          {view.kind === 'doc' && <span className="ws-crumb">{L('Document', 'مستند')} {c.documents.find((d) => d.id === view.id)?.number}</span>}
        </nav>
        <div className="ws-body">
          {view.kind === 'home' && <Desk openDoc={openDoc} setView={setView} />}
          {view.kind === 'doc' && <DocViewer key={view.id} docId={view.id} onClose={() => setView({ kind: 'home' })} />}
          {view.kind === 'board' && <EvidenceBoard />}
          {view.kind === 'timeline' && <TimelineBuilder />}
          {view.kind === 'report' && <FinalReport onSubmitted={onShowResult} />}
        </div>
      </main>

      <aside className="ally" aria-label={L('AI companion', 'الرفيق الذكي')}>
        <Companion companion={companion} openDoc={openDoc} />
      </aside>

      <nav className="mobile-nav" aria-label={L('Sections', 'الأقسام')}>
        <button className={pane === 'files' ? 'active' : ''} onClick={() => setPane('files')}>📁<span>{L('Files', 'الملفات')}</span></button>
        <button className={pane === 'work' ? 'active' : ''} onClick={() => setPane('work')}>🔎<span>{L('Workspace', 'مساحة العمل')}</span></button>
        <button className={pane === 'ally' ? 'active' : ''} onClick={() => setPane('ally')}>
          <img src={companion.img} alt="" />
          <span>{L(companion.name, companion.nameAr)}</span>
        </button>
      </nav>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>
        ))}
      </div>
      {settings && <Settings onClose={() => setSettings(false)} />}
    </div>
  );
}

function Desk({ openDoc, setView }: { openDoc: (id: string) => void; setView: (v: View) => void }) {
  const { c, s, stage, L } = useGame();
  const next = c.documents.find((d) => !s.opened.includes(d.id) && d.unlockStage <= stage);
  return (
    <div className="desk">
      <div className="desk-folder">
        <div className="df-stitch" />
        <div className="df-pocket left">
          <div className="ticket t1">{L('ACCESS CARD', 'بطاقة دخول')}</div>
          <div className="ticket t2">{L('CCTV STILL', 'صورة كاميرا')}</div>
        </div>
        <div className="df-pocket right">
          <div className="ticket t3">MR-014</div>
          <div className="ticket t4">S-02</div>
        </div>
        <div className="df-center">
          <div className="df-sheet back" />
          <div className="df-sheet mid" />
          <div className="df-sheet front">
            <div className="dfs-head">{L('NOVA TECH · INTERNAL SECURITY · CASE', 'نوفا تك · الأمن الداخلي · القضية')} {c.caseNumber}</div>
            <h2>{c.title}</h2>
            <p className="dfs-meta">{c.difficulty} · {L('Assigned to Junior Investigator', 'مُسند إلى المحقق المبتدئ')}{s.playerName ? ` ${s.playerName}` : ''}</p>
            <p>
              {L(
                'The only working prototype of NOVA-X vanished from Development Room D-04 the night before an industry exhibition. Examine the file, compare every source, and file a report that the evidence can defend.',
                'اختفى النموذج العامل الوحيد من NOVA-X من غرفة التطوير D-04 ليلة معرض صناعي مهم. افحص الملف، وقارن كل المصادر، وقدّم تقريرًا تستطيع الأدلة الدفاع عنه.',
              )}
            </p>
            <div className="dfs-actions">
              {next ? (
                <button className="btn-gold" onClick={() => openDoc(next.id)}>
                  {s.opened.length === 0 ? L('Open the briefing', 'افتح ملخص القضية') : `${L('Continue', 'تابع')} · ${next.number} ${next.title}`}
                </button>
              ) : stage === 4 ? (
                <button className="btn-gold" onClick={() => setView({ kind: 'report' })}>{L('Write the final report', 'اكتب التقرير النهائي')}</button>
              ) : null}
              <button className="btn-ghost" onClick={() => setView({ kind: 'board' })}>{L('Evidence Board', 'لوحة الأدلة')}</button>
            </div>
            <div className="dfs-stamp">{L('CONFIDENTIAL', 'سري')}</div>
          </div>
        </div>
        <div className="df-card">{L('MAWTEN', 'موطن')}<br /><small>{L('Detective Academy', 'أكاديمية المحققين')}</small></div>
      </div>
      <ol className="stage-track">
        {c.stages.map((st, i) => (
          <li key={st.id} className={i < stage ? 'done' : i === stage ? 'now' : ''}>
            <span className="st-dot">{i < stage ? '✓' : i + 1}</span>
            <span className="st-name">{st.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function navigate(v: View) {
  window.dispatchEvent(new CustomEvent<View>('nav', { detail: v }));
}

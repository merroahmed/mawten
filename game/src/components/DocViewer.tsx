import { useState } from 'react';
import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';
import { pinEvidence } from './Fact';
import { IncidentDoc, DiscoveryDoc, MaintenanceDoc, InspectionDoc } from './docs/Reports';
import SuspectsDoc from './docs/SuspectsDoc';
import AccessLogDoc from './docs/AccessLogDoc';
import CctvMailDoc from './docs/CctvMailDoc';

export default function DocViewer({ docId, onClose }: { docId: string; onClose: () => void }) {
  const { c, s, set, toast, L } = useGame();
  const doc = c.documents.find((d) => d.id === docId)!;
  const [zoom, setZoom] = useState(1);
  const [side, setSide] = useState(() => window.innerWidth >= 1560);
  const items = c.evidence.filter((e) => e.docId === docId);

  const body = (() => {
    switch (doc.template) {
      case 'incident': return <IncidentDoc />;
      case 'suspects': return <SuspectsDoc />;
      case 'discovery': return <DiscoveryDoc />;
      case 'accessLog': return <AccessLogDoc />;
      case 'cctvMail': return <CctvMailDoc />;
      case 'maintenance': return <MaintenanceDoc />;
      case 'inspection': return <InspectionDoc />;
      default: return null;
    }
  })();

  return (
    <div className={`viewer ${side ? 'with-side' : ''}`}>
      <div className="viewer-bar">
        <button className="btn-ghost sm" onClick={onClose} aria-label={L('Back to desk', 'العودة للمكتب')}>{L('‹ Desk', '› المكتب')}</button>
        <div className="vb-title">
          <span className="vb-num">{doc.number}</span> {doc.title} <span className="vb-code">{doc.code}</span>
        </div>
        <div className="vb-tools">
          <button className="icon-btn" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(2)))} aria-label={L('Zoom out', 'تصغير')}>−</button>
          <span className="vb-zoom">{Math.round(zoom * 100)}%</span>
          <button className="icon-btn" onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.1).toFixed(2)))} aria-label={L('Zoom in', 'تكبير')}>+</button>
          <button className={`btn-ghost sm ${side ? 'on' : ''}`} onClick={() => setSide((v) => !v)} aria-pressed={side}>
            {L('Evidence & notes', 'الأدلة والملاحظات')}
          </button>
        </div>
      </div>
      <div className="viewer-main">
        <div className="paper-scroll">
          <div className="paper-zoom" style={{ zoom }}>
            <div className="doc-open">{body}</div>
          </div>
          <p className="viewer-tip">{L('Tip: click any underlined line to highlight it as evidence. Text is selectable and searchable (Ctrl/⌘ + F).', 'نصيحة: اضغط على أي سطر مسطّر لتمييزه كدليل. النص قابل للتحديد والبحث (Ctrl/⌘ + F).')}</p>
        </div>
        {side && (
          <aside className="viewer-side">
            <h4>{L('Evidence in this document', 'الأدلة في هذا المستند')}</h4>
            {items.length === 0 && <p className="muted">{L('This document is a working tool — no fixed evidence entries.', 'هذا المستند أداة عمل — لا يحتوي أدلة ثابتة.')}</p>}
            <ul className="ev-list">
              {items.map((e) => {
                const marked = s.marked.includes(e.id);
                const pinned = s.board.cards.some((b) => b.refId === e.id);
                return (
                  <li key={e.id} className={marked ? 'marked' : ''}>
                    <div className="evl-title">
                      <span className={`kind k-${e.kind}`}>{kindLabel(e.kind, L)}</span> {e.title}
                    </div>
                    <div className="evl-actions">
                      <button
                        className="link"
                        onClick={() => set((p) => ({ ...p, marked: marked ? p.marked.filter((x) => x !== e.id) : [...p.marked, e.id] }))}
                      >
                        {marked ? L('✓ Highlighted', '✓ مميَّز') : L('Highlight', 'تمييز')}
                      </button>
                      <button
                        className="link"
                        disabled={pinned}
                        onClick={() => {
                          sfx.pin();
                          set((p) => pinEvidence(p, e.id));
                          toast(`${L('Pinned to Evidence Board', 'تم التثبيت على لوحة الأدلة')}: ${e.title}`, 'teal');
                        }}
                      >
                        {pinned ? L('📌 On board', '📌 على اللوحة') : L('📌 Pin to board', '📌 ثبّت على اللوحة')}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <label className="notes">
              <span>{L('My notes', 'ملاحظاتي')} · {doc.number}</span>
              <textarea
                value={s.notes[docId] ?? ''}
                onChange={(e) => set((p) => ({ ...p, notes: { ...p.notes, [docId]: e.target.value } }))}
                placeholder={L('Write what stands out, contradictions, questions…', 'اكتب ما يلفت انتباهك، التناقضات، الأسئلة…')}
                rows={6}
              />
              <small>{L('Saved automatically', 'يُحفظ تلقائيًا')}</small>
            </label>
          </aside>
        )}
      </div>
    </div>
  );
}

export function kindLabel(kind: string, L: (en: string, ar: string) => string) {
  const map: Record<string, [string, string]> = {
    statement: ['statement', 'إفادة'],
    record: ['record', 'سجل'],
    image: ['image', 'صورة'],
    email: ['email', 'رسالة'],
    report: ['report', 'تقرير'],
    note: ['hypothesis', 'فرضية'],
  };
  const v = map[kind] ?? [kind, kind];
  return L(v[0], v[1]);
}

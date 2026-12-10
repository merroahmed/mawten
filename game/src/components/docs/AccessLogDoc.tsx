import Fact from '../Fact';
import { useGame } from '../../engine/store';
import { useContent } from './useContent';

export default function AccessLogDoc() {
  const { L, lang } = useGame();
  const { accessLog } = useContent();
  return (
    <article className="paper paper-printout doc-acl">
      <div className="feed-holes left" aria-hidden />
      <div className="feed-holes right" aria-hidden />
      <div className="po-inner">
        <pre className="po-head" aria-label={L('Log header', 'رأس السجل')}>{lang === 'ar'
          ? `شركة نوفا تك ─ نظام التحكم في دخول المبنى v4.2
================================================================
رقم السجل ...... ${accessLog.logId}
التاريخ ........ ${accessLog.date}
المصدر ......... بطاقات الدخول الإلكترونية للموظفين
================================================================`
          : `NOVA TECH CORPORATION ─ BUILDING ACCESS CONTROL SYSTEM v4.2
================================================================
LOG ID ........ ${accessLog.logId}
DATE .......... ${accessLog.date}
SOURCE ........ Electronic employee access cards
================================================================`}</pre>
        <div className="po-table" role="table" aria-label={L('Access records', 'سجلات الدخول')}>
          <div className="po-row po-th" role="row">
            <span role="columnheader">#</span>
            <span role="columnheader">{L('EMPLOYEE', 'الموظف')}</span>
            <span role="columnheader">{L('ENTRY TIME', 'وقت الدخول')}</span>
            <span role="columnheader">{L('ACCESSED AREA', 'المنطقة')}</span>
            <span role="columnheader">{L('EXIT TIME', 'وقت الخروج')}</span>
          </div>
          {accessLog.rows.map((r, i) => (
            <Fact id={r.ev} key={r.ev} block>
              <span className="po-row" role="row">
                <span role="cell">{String(i + 1).padStart(3, '0')}</span>
                <span role="cell">{r.employee}</span>
                <span role="cell">{r.entry}</span>
                <span role="cell">{r.area}</span>
                <span role="cell">{r.exit}</span>
              </span>
            </Fact>
          ))}
        </div>
        <pre className="po-foot">{`----------------------------------------------------------------
${L('END OF RECORDS', 'نهاية السجلات')} · ${accessLog.rows.length} ${L('ENTRIES', 'قيود')}`}</pre>
        <div className="po-notes">
          <b>{L('IMPORTANT SYSTEM NOTES', 'ملاحظات مهمة من النظام')}</b>
          <ul>
            {accessLog.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

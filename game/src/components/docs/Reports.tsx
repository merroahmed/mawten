import Fact from '../Fact';
import { useGame } from '../../engine/store';
import { useContent } from './useContent';

function PageFoot({ form, page = '1 / 1' }: { form: string; page?: string }) {
  const { L } = useGame();
  return (
    <div className="page-foot">
      <span>{form}</span>
      <span>{L('NOVA TECH CORPORATION · CONFIDENTIAL', 'شركة نوفا تك · سري')}</span>
      <span>{L('Page', 'صفحة')} {page}</span>
    </div>
  );
}

export function IncidentDoc() {
  const { L } = useGame();
  const { incident } = useContent();
  return (
    <article className="paper paper-manila doc-incident">
      <div className="clip" aria-hidden />
      <header className="dochead">
        <div className="dh-org">
          <div className="dh-logo">◆</div>
          <div>
            <div className="dh-company">{L('NOVA TECH CORPORATION', 'شركة نوفا تك')}</div>
            <div className="dh-dept">{L('Internal Security Department · Case Briefing', 'إدارة الأمن الداخلي · ملخص القضية')}</div>
          </div>
        </div>
        <div className="dh-box">
          <span>{L('CASE ID', 'رقم القضية')}</span>
          <b>{incident.caseId}</b>
        </div>
      </header>
      <div className="stamp stamp-red rot-8">{L('CONFIDENTIAL', 'سري')}</div>
      <h1 className="doc-title typed">{incident.title}</h1>
      <div className="rule double" />
      <div className="typed body">
        {incident.paragraphs.map((p, i) =>
          i === 4 ? (
            <p key={i}><Fact id="ev-incident">{p}</Fact></p>
          ) : (
            <p key={i}>{p}</p>
          ),
        )}
      </div>
      <h2 className="sect">{L('WHAT IS MISSING?', 'ما المفقود؟')}</h2>
      <table className="form-table typed">
        <tbody>
          {incident.missing.map(([k, v], i) => (
            <tr key={k}>
              <th>{k}</th>
              <td className={i === 4 ? 'unknown' : ''}>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mission">
        <div className="mission-tab">{L('YOUR MISSION', 'مهمتك')}</div>
        {incident.mission.map((m) => (
          <p key={m}>{m}</p>
        ))}
      </div>
      <div className="sign-row">
        <div className="sign">
          <span className="sig hand">{L('I. Security', 'الأمن الداخلي')}</span>
          <span className="sig-line">{L('Issued by · Internal Security Department', 'صادر عن · إدارة الأمن الداخلي')}</span>
        </div>
        <div className="sign">
          <span className="sig hand">&nbsp;</span>
          <span className="sig-line">{L('Received by · Junior Investigator', 'استلمه · المحقق المبتدئ')}</span>
        </div>
      </div>
      <PageFoot form="FORM IS-01" />
    </article>
  );
}

export function DiscoveryDoc() {
  const { L } = useGame();
  const { discovery } = useContent();
  return (
    <article className="paper paper-telegram doc-discovery">
      <div className="tg-top">
        <div className="tg-left">
          <small>{L('Department', 'القسم')}</small>
          <span className="hand">{L('Product Development', 'تطوير المنتجات')}</span>
          <small>{L('RECEIVED', 'تم الاستلام')}</small>
        </div>
        <div className="tg-center">
          <h1>{L('DISCOVERY REPORT', 'تقرير الاكتشاف')}</h1>
          <p>{L('Report of a missing asset, completed by the first person to observe the incident.', 'بلاغ عن أصل مفقود، يملؤه أول شخص لاحظ الواقعة.')}</p>
        </div>
        <div className="tg-right">
          <span className="tg-no">№ <span className="hand">{discovery.reportId}</span></span>
          <small>{L('INTERNAL SECURITY', 'الأمن الداخلي')}</small>
        </div>
      </div>
      <div className="tg-fields">
        <label><span>{L('DATE:', 'التاريخ:')}</span><b className="hand">{discovery.date}</b></label>
        <label><span>{L('DISCOVERED BY:', 'اكتشفه:')}</span><b className="hand">{discovery.discoveredBy}</b></label>
        <label><span>{L('POSITION:', 'الوظيفة:')}</span><b className="hand">{discovery.position}</b></label>
      </div>
      <div className="tg-body">
        {discovery.paragraphs.map((p, i) => (
          <p key={i} className="ruled">
            {i === 0 || i === 3 ? <Fact id="ev-discovery">{p}</Fact> : p}
          </p>
        ))}
      </div>
      <div className="tg-cols">
        <section>
          <h2 className="sect sm">{L('INCIDENT LOCATION', 'موقع الواقعة')}</h2>
          <dl className="dl-lines">
            {discovery.location.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="sect sm">{L('INITIAL OBSERVATIONS', 'الملاحظات الأولية')}</h2>
          <ul className="ticks">
            {discovery.observations.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      </div>
      <div className="tg-bottom">
        <div className="sign">
          <span className="sig hand">{discovery.discoveredBy}</span>
          <span className="sig-line">{L('Signature of reporting employee', 'توقيع الموظف المُبلِّغ')}</span>
        </div>
        <div className="office-stamp">
          <span>{L('INTERNAL SECURITY', 'الأمن الداخلي')}</span>
          <b>{L('RECEIVED', 'استُلم')}</b>
          <span>{L('MON · 15 JUN 2026', 'الاثنين · 15 يونيو 2026')}</span>
        </div>
      </div>
      <div className="tg-strip">
        <b>DR</b>
        <span>{L('NT-FORM 03 · In case of a missing asset, report immediately to Internal Security.', 'نموذج NT-03 · في حال فقدان أي أصل، أبلغ الأمن الداخلي فورًا.')}</span>
      </div>
    </article>
  );
}

export function MaintenanceDoc() {
  const { L } = useGame();
  const { maintenance } = useContent();
  return (
    <article className="paper paper-cool doc-maint">
      <header className="wo-head">
        <div>
          <div className="wo-dept">{maintenance.department}</div>
          <h1>{L('MAINTENANCE REPORT', 'تقرير الصيانة')}</h1>
        </div>
        <div className="wo-id">
          <span>{L('REPORT ID', 'رقم التقرير')}</span>
          <b>{maintenance.reportId}</b>
        </div>
      </header>
      <div className="wo-meta">
        <div><span>{L('Location', 'الموقع')}</span><b>{L('Development Room D-04', 'غرفة التطوير D-04')}</b></div>
        <div><span>{L('System', 'النظام')}</span><b>{L('Cooling unit / temperature monitoring', 'وحدة التبريد / مراقبة الحرارة')}</b></div>
        <div><span>{L('Period', 'الفترة')}</span><b>{L('Sunday evening', 'مساء الأحد')}</b></div>
        <div><span>{L('Priority', 'الأولوية')}</span><b className="pri">{L('SENSITIVE EQUIPMENT', 'معدات حساسة')}</b></div>
      </div>
      <div className="wo-body">
        <div className="thermo" aria-hidden>
          <div className="th-bulb" />
          <div className="th-tube"><div className="th-fill" /></div>
          <span className="th-label">{L('ABOVE RECOMMENDED RANGE', 'فوق النطاق الموصى به')}</span>
        </div>
        <div className="typed body">
          <Fact id="ev-maint" block>
            {maintenance.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Fact>
        </div>
      </div>
      <h2 className="sect">{L('MAINTENANCE FINDINGS', 'نتائج الصيانة')}</h2>
      <ul className="checkboxes">
        {maintenance.findings.map((f) => (
          <li key={f}>
            <span className="cb" aria-hidden>✓</span>
            {f}
          </li>
        ))}
      </ul>
      <div className="limitation">
        <b>{L('NOTE', 'ملاحظة')}</b>
        <p>{maintenance.limitation}</p>
      </div>
      <div className="sign-row">
        <div className="sign">
          <span className="sig hand">{L('Facilities Desk', 'مكتب المرافق')}</span>
          <span className="sig-line">{maintenance.department}</span>
        </div>
        <div className="stamp stamp-blue rot-5">{L('FACILITIES', 'المرافق')}</div>
      </div>
      <PageFoot form="FM-WO-14" />
    </article>
  );
}

export function InspectionDoc() {
  const { L } = useGame();
  const { inspection } = useContent();
  return (
    <article className="paper paper-official doc-inspect">
      <div className="seal" aria-hidden>
        <span>NOVA TECH</span>
        <b>◆</b>
        <span>{L('SECURITY', 'الأمن')}</span>
      </div>
      <header className="of-head">
        <div className="of-kicker">{L('NOVA TECH CORPORATION · Maintenance & Security Teams', 'شركة نوفا تك · فريقا الصيانة والأمن')}</div>
        <h1>{L('STORAGE INSPECTION REPORT', 'تقرير فحص المخزن')}</h1>
        <div className="of-meta">
          <span>{L('REPORT ID', 'رقم التقرير')} <b>{inspection.reportId}</b></span>
          <span>{L('DATE', 'التاريخ')} <b>{inspection.date}</b></span>
          <span>{L('LOCATION', 'الموقع')} <b>{inspection.location}</b></span>
        </div>
      </header>
      <div className="typed body">
        {inspection.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <h2 className="sect">{L('INSPECTION FINDINGS', 'نتائج الفحص')}</h2>
      <Fact id="ev-sir" block>
        <table className="of-table">
          <tbody>
            {inspection.findings.map(([k, v], i) => (
              <tr key={k}>
                <th>{k}</th>
                <td>
                  {v}
                  {i === 1 && <span className="match">{L('MATCH ✓', 'مطابق ✓')}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Fact>
      <div className="typed body closing">
        {inspection.closing.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className="sign-row">
        <div className="sign">
          <span className="sig hand">{L('Maintenance Team', 'فريق الصيانة')}</span>
          <span className="sig-line">{L('Inspecting officer', 'مسؤول الفحص')}</span>
        </div>
        <div className="sign">
          <span className="sig hand">{L('Security Team', 'فريق الأمن')}</span>
          <span className="sig-line">{L('Witness', 'شاهد')}</span>
        </div>
        <div className="stamp stamp-green rot-6">{L('LOCATED', 'تم العثور عليه')}</div>
      </div>
      <PageFoot form="SIR FORM 01" />
    </article>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError } from '../lib/api';

type Tab = 'overview' | 'users' | 'content' | 'submissions' | 'reports' | 'certificates' | 'events';
const fmt = (ms: number | null) => (ms ? new Date(ms).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '—');

export default function Admin() {
  const { L } = useApp();
  const [tab, setTab] = useState<Tab>('overview');
  const tabs: [Tab, string, string][] = [
    ['overview', 'Overview', 'نظرة عامة'], ['users', 'Users', 'المستخدمين'], ['content', 'Courses & lessons', 'المجالات والدروس'],
    ['submissions', 'Submissions', 'التسليمات'], ['reports', 'Reports', 'البلاغات'], ['certificates', 'Certificates', 'الشهادات'], ['events', 'Activity', 'النشاط'],
  ];
  return (
    <div className="page admin">
      <header className="page-head"><h1>{L('Admin dashboard', 'لوحة الإدارة')}</h1></header>
      <div className="tabs scroll">{tabs.map(([k, en, ar]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{L(en, ar)}</button>)}</div>
      {tab === 'overview' && <Overview />}
      {tab === 'users' && <Users />}
      {tab === 'content' && <Content />}
      {tab === 'submissions' && <Simple path="/admin/submissions" k="submissions" cols={['done_at', 'email', 'slug', 'title_en', 'submission']} />}
      {tab === 'reports' && <Reports />}
      {tab === 'certificates' && <Certs />}
      {tab === 'events' && <Simple path="/admin/events" k="events" cols={['created_at', 'type', 'email', 'data', 'emailed']} />}
    </div>
  );
}

function Overview() {
  const { L } = useApp();
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    api('/admin/overview').then(setD);
  }, []);
  if (!d) return <span className="spinner" />;
  const max = Math.max(1, ...d.daily.map((x: any) => x.views));
  return (
    <>
      {(!d.config.adminEmail || !d.config.mail) && (
        <p className="note">⚠️ {!d.config.mail ? L('SMTP is not configured: notification emails are only printed in the server log.', 'الـ SMTP مش متظبط: إيميلات الإشعارات بتتطبع في سجل السيرفر بس.') : ''}</p>
      )}
      <div className="kpis">
        {[
          [d.users, L('Accounts', 'الحسابات')], [d.newUsers7d, L('New (7 days)', 'جداد (7 أيام)')], [d.activeToday, L('Active today', 'نشطين النهارده')],
          [d.guestsToday, L('Guests today', 'ضيوف النهارده')], [d.visitsToday, L('Visits today', 'زيارات النهارده')], [d.viewsToday, L('Page views today', 'مشاهدات النهارده')],
          [d.certificates, L('Certificates', 'الشهادات')], [d.openReports, L('Open reports', 'بلاغات مفتوحة')],
        ].map(([v, label]) => <div key={label} className="kpi glass"><b>{v}</b><small>{label}</small></div>)}
      </div>
      <section className="card glass">
        <h2>{L('Last 30 days (consented visitors only)', 'آخر 30 يوم (الزوار الموافقين بس)')}</h2>
        {d.daily.length === 0 ? <p className="muted">{L('No data yet.', 'لسه مفيش بيانات.')}</p> : (
          <div className="mini-chart" role="img" aria-label={L('Daily page views', 'المشاهدات اليومية')}>
            {d.daily.map((x: any) => <div key={x.day} title={`${x.day}: ${x.views} views, ${x.visits} visits`}><span style={{ height: `${(x.views / max) * 100}%` }} /><small>{x.day.slice(8)}</small></div>)}
          </div>
        )}
      </section>
      <div className="two-col">
        <section className="card glass"><h2>{L('Top pages', 'أكتر الصفحات')}</h2><table className="table"><tbody>{d.topPages.map((p: any) => <tr key={p.path}><td dir="ltr">{p.path}</td><td>{p.views}</td></tr>)}</tbody></table></section>
        <section className="card glass"><h2>{L('Referrers', 'المصادر')}</h2><table className="table"><tbody>{d.referrers.map((p: any) => <tr key={p.ref_host}><td dir="ltr">{p.ref_host}</td><td>{p.visits}</td></tr>)}</tbody></table></section>
      </div>
    </>
  );
}

function Users() {
  const { L, toast, user: me } = useApp();
  const [q, setQ] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [sel, setSel] = useState<any>(null);
  const search = () => api(`/admin/users?q=${encodeURIComponent(q)}`).then((r: any) => setUsers(r.users));
  useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const open = (id: number) => api(`/admin/users/${id}`).then(setSel);
  const setRole = async (id: number, role: string) => {
    try {
      await api(`/admin/users/${id}`, { method: 'PATCH', body: { role } });
      search();
      open(id);
    } catch (e) {
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };
  return (
    <div className="two-col wide-first">
      <section className="card glass">
        <form className="inline-form" onSubmit={(e) => { e.preventDefault(); search(); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Search name or email', 'ابحث بالاسم أو البريد')} />
          <button className="btn ghost sm">{L('Search', 'بحث')}</button>
        </form>
        <table className="table">
          <thead><tr><th>{L('Name', 'الاسم')}</th><th>Email</th><th>XP</th><th>{L('Last seen', 'آخر ظهور')}</th></tr></thead>
          <tbody>{users.map((u) => <tr key={u.id} className="clickable" onClick={() => open(u.id)}><td>{u.role === 'admin' ? '🛡️ ' : ''}{u.name}</td><td dir="ltr">{u.email}</td><td>{u.xp}</td><td>{fmt(u.lastSeen)}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="card glass">
        {!sel ? <p className="muted">{L('Select a user.', 'اختار مستخدم.')}</p> : (
          <>
            <h2>{sel.user.name}</h2>
            <p className="small" dir="ltr">{sel.user.email} · {L('joined', 'انضم')} {fmt(sel.user.createdAt)}</p>
            <p>{L('Level', 'المستوى')} {sel.user.level} · {sel.user.xp} XP · {sel.user.stars}★ · {L('companion', 'الرفيق')}: {sel.user.companion || '—'}</p>
            {sel.user.id !== me?.id && (
              <button className="btn ghost sm" onClick={() => setRole(sel.user.id, sel.user.role === 'admin' ? 'user' : 'admin')}>
                {sel.user.role === 'admin' ? L('Remove admin', 'شيل صلاحية الأدمن') : L('Make admin', 'اعمله أدمن')}
              </button>
            )}
            <h3>{L('Courses', 'المجالات')}</h3>
            <ul className="plain">{sel.courses.map((c: any) => <li key={c.slug} className="row-between"><span>{c.title}</span><small>{c.levelsDone}/{c.levels} · {c.finished}/{c.total}</small></li>)}</ul>
            <h3>{L('Games', 'الألعاب')}</h3>
            <ul className="plain">{sel.games.map((g: any) => <li key={g.game_id}>{g.game_id}: {g.best_score}/100 ({g.attempts}×)</li>)}</ul>
            <h3>{L('Recent activity', 'النشاط الأخير')}</h3>
            <ul className="plain small">{sel.activity.map((a: any, i: number) => <li key={i}>{fmt(a.created_at)} — {a.type}</li>)}</ul>
            <h3>{L('Pages visited', 'الصفحات')}</h3>
            <ul className="plain small">{sel.pages.map((p: any) => <li key={p.path} dir="ltr">{p.path} · {p.views}</li>)}</ul>
          </>
        )}
      </section>
    </div>
  );
}

function Simple({ path, k, cols }: { path: string; k: string; cols: string[] }) {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => {
    api(path).then((r: any) => setRows(r[k]));
  }, [path, k]);
  if (!rows) return <span className="spinner" />;
  return (
    <section className="card glass">
      <table className="table">
        <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{cols.map((c) => <td key={c} className={c === 'submission' || c === 'data' ? 'wrap' : ''}>{/_at$/.test(c) ? fmt(r[c]) : String(r[c] ?? '')}</td>)}</tr>)}</tbody>
      </table>
    </section>
  );
}

function Reports() {
  const { L } = useApp();
  const [rows, setRows] = useState<any[]>([]);
  const load = () => api('/admin/reports').then((r: any) => setRows(r.reports));
  useEffect(() => {
    load();
  }, []);
  return (
    <section className="card glass">
      <table className="table">
        <thead><tr><th>{L('Date', 'التاريخ')}</th><th>{L('Type', 'النوع')}</th><th>{L('Details', 'التفاصيل')}</th><th>{L('From', 'من')}</th><th /></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className={r.status === 'open' ? 'hl' : ''}>
            <td>{fmt(r.created_at)}</td><td>{r.category}</td><td className="wrap">{r.details}</td><td dir="ltr">{r.email || L('guest', 'ضيف')}</td>
            <td><button className="btn ghost sm" onClick={() => api(`/admin/reports/${r.id}`, { method: 'PATCH', body: { status: r.status === 'open' ? 'reviewed' : 'open' } }).then(load)}>{r.status === 'open' ? L('Mark reviewed', 'تمت المراجعة') : L('Reopen', 'افتح تاني')}</button></td>
          </tr>
        ))}</tbody>
      </table>
    </section>
  );
}

function Certs() {
  const { L } = useApp();
  const [rows, setRows] = useState<any[]>([]);
  const load = () => api('/admin/certificates').then((r: any) => setRows(r.certificates));
  useEffect(() => {
    load();
  }, []);
  return (
    <section className="card glass">
      <table className="table">
        <thead><tr><th>Code</th><th>{L('Learner', 'المتعلم')}</th><th>{L('Title', 'العنوان')}</th><th>{L('Date', 'التاريخ')}</th><th /></tr></thead>
        <tbody>{rows.map((c) => (
          <tr key={c.id} className={c.revoked ? 'muted' : ''}>
            <td dir="ltr"><Link to={`/certificate/${c.code}`}>{c.code}</Link></td><td>{c.name} <small dir="ltr">{c.email}</small></td><td>{c.title_en}</td><td>{fmt(c.issued_at)}</td>
            <td><button className="btn ghost sm" onClick={() => api(`/admin/certificates/${c.id}`, { method: 'PATCH', body: { revoked: !c.revoked } }).then(load)}>{c.revoked ? L('Restore', 'استرجاع') : L('Revoke', 'إلغاء')}</button></td>
          </tr>
        ))}</tbody>
      </table>
    </section>
  );
}

/* ---------- content editor ---------- */
function Content() {
  const { L, toast } = useApp();
  const [courses, setCourses] = useState<any[] | null>(null);
  const [cid, setCid] = useState<number | null>(null);
  const load = () => api('/admin/courses').then((r: any) => { setCourses(r.courses); setCid((c) => c ?? r.courses[0]?.id); });
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = async (path: string, body: any, method = 'PATCH') => {
    try {
      await api(path, { method, body });
      toast(L('Saved.', 'اتحفظ.'), 'ok');
      load();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'network';
      const m: Record<string, string> = {
        part_over_30_min: L('Each video part must be 30 minutes or less. Split it into chapters.', 'كل جزء فيديو لازم يكون 30 دقيقة أو أقل. قسّمه لأجزاء.'),
        video_must_be_https: L('Video links must start with https://', 'رابط الفيديو لازم يبدأ بـ https://'),
        bad_range: L('The end time must be after the start time.', 'وقت النهاية لازم يكون بعد البداية.'),
      };
      toast(m[code] || errorText(code, L), 'warn');
    }
  };
  if (!courses) return <span className="spinner" />;
  const c = courses.find((x) => x.id === cid);
  return (
    <div className="content-editor">
      <div className="tabs scroll">{courses.map((x) => <button key={x.id} className={x.id === cid ? 'on' : ''} onClick={() => setCid(x.id)}>{x.title_en}</button>)}</div>
      {c && (
        <>
          <section className="card glass">
            <CourseForm c={c} onSave={(b) => save(`/admin/courses/${c.id}`, b)} />
            <p className="small muted">{L('To place level points on the map, open the course map and use “Place points”.', 'عشان تظبط نقاط المستويات على الخريطة، افتح خريطة المجال واستخدم "ضبط النقاط".')} <Link to={`/app/learn/${c.slug}`}>{L('Open map', 'افتح الخريطة')}</Link></p>
          </section>
          {c.levels.map((lv: any) => (
            <section key={lv.id} className="card glass">
              <LevelForm lv={lv} onSave={(b) => save(`/admin/levels/${lv.id}`, b)} onDelete={() => confirm(L('Delete this level and its lessons?', 'تحذف المستوى ده ودروسه؟')) && save(`/admin/levels/${lv.id}`, undefined, 'DELETE')} />
              <h3>{L('Lessons', 'الدروس')}</h3>
              {lv.lessons.map((ls: any) => <LessonForm key={ls.id} ls={ls} onSave={(b) => save(`/admin/lessons/${ls.id}`, b)} onDelete={() => confirm(L('Delete this lesson?', 'تحذف الدرس؟')) && save(`/admin/lessons/${ls.id}`, undefined, 'DELETE')} />)}
              <button className="btn ghost sm" onClick={() => save(`/admin/levels/${lv.id}/lessons`, {}, 'POST')}>+ {L('Lesson', 'درس')}</button>
              <h3>{L('Challenges', 'التحديات')}</h3>
              {lv.tasks.map((tk: any) => <TaskForm key={tk.id} tk={tk} onSave={(b) => save(`/admin/tasks/${tk.id}`, b)} onDelete={() => confirm(L('Delete?', 'حذف؟')) && save(`/admin/tasks/${tk.id}`, undefined, 'DELETE')} />)}
              <button className="btn ghost sm" onClick={() => save(`/admin/levels/${lv.id}/tasks`, {}, 'POST')}>+ {L('Challenge', 'تحدي')}</button>
            </section>
          ))}
          <button className="btn gold" onClick={() => save(`/admin/courses/${c.id}/levels`, {}, 'POST')}>+ {L('Add level', 'ضيف مستوى')}</button>
        </>
      )}
    </div>
  );
}

function useForm(init: Record<string, any>) {
  const [v, setV] = useState(init);
  const f = (k: string, type = 'text') => ({
    value: v[k] ?? '',
    type,
    onChange: (e: any) => setV({ ...v, [k]: e.target.value }),
  });
  return { v, f, setV };
}

function CourseForm({ c, onSave }: { c: any; onSave: (b: any) => void }) {
  const { L } = useApp();
  const { v, f, setV } = useForm({ title_ar: c.title_ar, title_en: c.title_en, desc_ar: c.desc_ar, desc_en: c.desc_en, source_note: c.source_note, published: !!c.published });
  return (
    <form className="admin-form" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <label>عنوان<input {...f('title_ar')} dir="rtl" /></label>
      <label>Title<input {...f('title_en')} dir="ltr" /></label>
      <label>وصف<textarea {...f('desc_ar')} dir="rtl" rows={2} /></label>
      <label>Description<textarea {...f('desc_en')} dir="ltr" rows={2} /></label>
      <label className="span2">{L('Source note (shown to learners)', 'ملاحظة المصادر (بتظهر للمتعلم)')}<textarea {...f('source_note')} rows={2} /></label>
      <label className="check"><input type="checkbox" checked={v.published} onChange={(e) => setV({ ...v, published: e.target.checked })} /> <span>{L('Published', 'منشور')}</span></label>
      <button className="btn gold sm">{L('Save course', 'احفظ المجال')}</button>
    </form>
  );
}

function LevelForm({ lv, onSave, onDelete }: { lv: any; onSave: (b: any) => void; onDelete: () => void }) {
  const { L } = useApp();
  const { v, f } = useForm({ title_ar: lv.title_ar, title_en: lv.title_en, goal_ar: lv.goal_ar, goal_en: lv.goal_en });
  return (
    <form className="admin-form" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <h2 className="span2">{L('Level', 'المستوى')} {lv.idx + 1} <small className="muted">({lv.x}%, {lv.y}%)</small></h2>
      <label>عنوان المستوى<input {...f('title_ar')} dir="rtl" /></label>
      <label>Level title<input {...f('title_en')} dir="ltr" /></label>
      <label>الهدف<textarea {...f('goal_ar')} dir="rtl" rows={2} /></label>
      <label>Goal<textarea {...f('goal_en')} dir="ltr" rows={2} /></label>
      <div className="row"><button className="btn gold sm">{L('Save level', 'احفظ المستوى')}</button><button type="button" className="btn danger sm" onClick={onDelete}>{L('Delete', 'حذف')}</button></div>
    </form>
  );
}

function LessonForm({ ls, onSave, onDelete }: { ls: any; onSave: (b: any) => void; onDelete: () => void }) {
  const { L } = useApp();
  const [open, setOpen] = useState(false);
  const { v, f } = useForm({
    title_ar: ls.title_ar, title_en: ls.title_en, goal_ar: ls.goal_ar, goal_en: ls.goal_en, body_ar: ls.body_ar, body_en: ls.body_en,
    video_url: ls.video_url, start_sec: ls.start_sec, end_sec: ls.end_sec, duration_min: ls.duration_min, source: ls.source,
  });
  const ready = !!(ls.video_url || ls.body_ar || ls.body_en);
  return (
    <div className="admin-lesson">
      <button className="lesson-head" onClick={() => setOpen((o) => !o)}>{ready ? '🟢' : '⚪'} {ls.idx + 1}. {ls.title_ar} / {ls.title_en}</button>
      {open && (
        <form className="admin-form" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
          <label>عنوان الدرس<input {...f('title_ar')} dir="rtl" /></label>
          <label>Lesson title<input {...f('title_en')} dir="ltr" /></label>
          <label>هدف الجزء<input {...f('goal_ar')} dir="rtl" /></label>
          <label>Part goal<input {...f('goal_en')} dir="ltr" /></label>
          <label className="span2">{L('Video link (YouTube/Vimeo, https)', 'رابط الفيديو (يوتيوب/فيميو، https)')}<input {...f('video_url', 'url')} dir="ltr" placeholder="https://www.youtube.com/watch?v=…" /></label>
          <label>{L('Part starts at (seconds)', 'الجزء بيبدأ عند (ثانية)')}<input {...f('start_sec', 'number')} min={0} /></label>
          <label>{L('Part ends at (seconds)', 'الجزء بيخلص عند (ثانية)')}<input {...f('end_sec', 'number')} min={0} /></label>
          <label>{L('Length in minutes (if no start/end)', 'المدة بالدقايق (لو مفيش بداية/نهاية)')}<input {...f('duration_min', 'number')} min={1} max={30} /></label>
          <label>{L('Source / credit', 'المصدر')}<input {...f('source')} /></label>
          <label>شرح الدرس<textarea {...f('body_ar')} dir="rtl" rows={4} /></label>
          <label>Lesson text<textarea {...f('body_en')} dir="ltr" rows={4} /></label>
          <p className="span2 small muted">{L('Each part must be ≤ 30 minutes. Split long videos at the end of an idea, giving each part its own title and goal.', 'كل جزء لازم يكون ≤ 30 دقيقة. قسّم الفيديو الطويل عند نهاية فكرة، وكل جزء ليه عنوان وهدف.')}</p>
          <div className="row"><button className="btn gold sm">{L('Save lesson', 'احفظ الدرس')}</button><button type="button" className="btn danger sm" onClick={onDelete}>{L('Delete', 'حذف')}</button></div>
        </form>
      )}
    </div>
  );
}

function TaskForm({ tk, onSave, onDelete }: { tk: any; onSave: (b: any) => void; onDelete: () => void }) {
  const { L } = useApp();
  const { v, f } = useForm({ title_ar: tk.title_ar, title_en: tk.title_en, prompt_ar: tk.prompt_ar, prompt_en: tk.prompt_en });
  return (
    <form className="admin-form" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <label>عنوان التحدي<input {...f('title_ar')} dir="rtl" /></label>
      <label>Challenge title<input {...f('title_en')} dir="ltr" /></label>
      <label>المطلوب<textarea {...f('prompt_ar')} dir="rtl" rows={2} /></label>
      <label>Prompt<textarea {...f('prompt_en')} dir="ltr" rows={2} /></label>
      <div className="row"><button className="btn gold sm">{L('Save', 'حفظ')}</button><button type="button" className="btn danger sm" onClick={onDelete}>{L('Delete', 'حذف')}</button></div>
    </form>
  );
}

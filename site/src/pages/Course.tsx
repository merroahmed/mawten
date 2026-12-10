import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError, type Bi } from '../lib/api';
import { sfx } from '../lib/sound';

interface Lesson { id: number; title: Bi; goal: Bi; body: Bi; videoUrl: string | null; startSec: number | null; endSec: number | null; durationMin: number | null; source: string | null; ready: boolean; done: boolean }
interface Task { id: number; title: Bi; prompt: Bi; done: boolean; submission: string }
interface Level { id: number; idx: number; x: number; y: number; state: 'done' | 'open' | 'locked'; finished: number; required: number; title: Bi; goal: Bi; lessons: Lesson[]; tasks: Task[] }
interface CourseData { course: { slug: string; title: Bi; desc: Bi; map: string | null; sourceNote: string }; complete: boolean; certificate: string | null; levels: Level[] }
interface Result { levelCompleted: boolean; courseCompleted: boolean; certificate: { code: string } | null }

/** YouTube/Vimeo links become an embed limited to the lesson's part (start → end). */
function embedUrl(url: string, start: number | null, end: number | null) {
  try {
    const u = new URL(url);
    let id = '';
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
    else if (u.hostname.includes('youtube.com')) id = u.searchParams.get('v') || u.pathname.split('/').pop() || '';
    if (id) {
      const p = new URLSearchParams({ rel: '0', modestbranding: '1' });
      if (start) p.set('start', String(start));
      if (end) p.set('end', String(end));
      return `https://www.youtube-nocookie.com/embed/${id}?${p}`;
    }
    if (u.hostname.includes('vimeo.com')) return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean).pop()}${start ? `#t=${start}s` : ''}`;
  } catch {
    /* not a URL */
  }
  return null;
}

export default function Course() {
  const { slug } = useParams();
  const { L, t, user, refreshUser, toast } = useApp();
  const [data, setData] = useState<CourseData | null>(null);
  const [missing, setMissing] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<{ course: boolean; cert: string | null } | null>(null);
  const [calibrate, setCalibrate] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => api<CourseData>(`/courses/${slug}`).then(setData).catch(() => setMissing(true)), [slug]);
  useEffect(() => {
    load();
  }, [load]);

  const afterProgress = async (r: Result) => {
    await load();
    refreshUser();
    if (r.courseCompleted) {
      sfx.success();
      setOpenId(null);
      setCelebrate({ course: true, cert: r.certificate?.code ?? null });
    } else if (r.levelCompleted) {
      sfx.success();
      setOpenId(null);
      setCelebrate({ course: false, cert: null });
    } else sfx.pop();
  };
  const run = async (fn: () => Promise<Result>) => {
    try {
      await afterProgress(await fn());
    } catch (e) {
      sfx.error();
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  /* admin: drag a point onto the path drawn in the map image */
  const dragId = useRef<number | null>(null);
  const onMapMove = (e: React.PointerEvent) => {
    if (!calibrate || dragId.current == null || !mapRef.current || !data) return;
    const r = mapRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 10;
    const y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 10;
    setData({ ...data, levels: data.levels.map((l) => (l.id === dragId.current ? { ...l, x, y } : l)) });
  };
  const onMapUp = async () => {
    if (!calibrate || dragId.current == null || !data) return;
    const lv = data.levels.find((l) => l.id === dragId.current)!;
    dragId.current = null;
    await api(`/admin/levels/${lv.id}`, { method: 'PATCH', body: { x: lv.x, y: lv.y } });
  };

  if (missing) return <div className="page"><p>{L('Course not found.', 'المجال ده مش موجود.')}</p><Link to="/app/learn">←</Link></div>;
  if (!data) return <div className="page"><span className="spinner" /></div>;

  const lv = data.levels.find((l) => l.id === openId) || null;
  const pts = data.levels.map((l) => `${l.x},${l.y}`).join(' ');
  const doneCount = data.levels.filter((l) => l.state === 'done').length;

  return (
    <div className="page course">
      <header className="page-head row-between">
        <div>
          <Link to="/app/learn" className="back">← {L('All fields', 'كل المجالات')}</Link>
          <h1>{t(data.course.title)}</h1>
          <p className="lead">{t(data.course.desc)}</p>
          {data.course.sourceNote && <p className="note">ℹ️ {data.course.sourceNote}</p>}
        </div>
        <div className="course-meta glass">
          <b>{doneCount}/{data.levels.length}</b>
          <small>{L('levels done', 'مستويات خلصت')}</small>
          {data.certificate && <Link className="btn gold sm" to={`/certificate/${data.certificate}`}>{L('Certificate', 'الشهادة')}</Link>}
          {user?.role === 'admin' && (
            <button className={`btn sm ${calibrate ? 'gold' : 'ghost'}`} onClick={() => setCalibrate((c) => !c)}>
              {calibrate ? L('Done placing', 'خلصت الضبط') : L('Place points', 'ضبط النقاط')}
            </button>
          )}
        </div>
      </header>

      {calibrate && <p className="note">{L('Drag each point onto the path drawn in the map. Positions save automatically.', 'اسحب كل نقطة لمكانها على الطريق المرسوم في الخريطة. الأماكن بتتحفظ لوحدها.')}</p>}

      <div className="journey glass">
        <div className="journey-map" ref={mapRef} onPointerMove={onMapMove} onPointerUp={onMapUp} onPointerLeave={onMapUp}>
          {data.course.map && <img src={data.course.map} alt="" draggable={false} />}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline points={pts} className="journey-trail" />
          </svg>
          {data.levels.map((l) => (
            <button
              key={l.id}
              className={`stop ${l.state} ${openId === l.id ? 'sel' : ''}`}
              style={{ left: `${l.x}%`, top: `${l.y}%` }}
              onPointerDown={(e) => {
                if (calibrate) {
                  dragId.current = l.id;
                  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                }
              }}
              onClick={() => {
                if (calibrate) return;
                if (l.state === 'locked') {
                  sfx.error();
                  toast(L('Finish the previous level first.', 'خلّص المستوى اللي قبله الأول.'), 'info');
                  return;
                }
                sfx.open();
                setOpenId(l.id);
              }}
              aria-label={`${L('Level', 'المستوى')} ${l.idx + 1}: ${t(l.title)} — ${l.state === 'done' ? L('done', 'خلص') : l.state === 'open' ? L('open', 'مفتوح') : L('locked', 'مقفول')}`}
            >
              <span>{l.state === 'done' ? '✓' : l.state === 'locked' ? '🔒' : l.idx + 1}</span>
              <em>{t(l.title)}</em>
            </button>
          ))}
        </div>
      </div>

      {lv && (
        <div className="drawer-wrap" onClick={() => setOpenId(null)}>
          <aside className="drawer glass" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t(lv.title)}>
            <button className="x" onClick={() => setOpenId(null)} aria-label={L('Close', 'إغلاق')}>×</button>
            <span className="eyebrow">{L('Level', 'المستوى')} {lv.idx + 1}</span>
            <h2>{t(lv.title)}</h2>
            {t(lv.goal) && <p className="lead">{t(lv.goal)}</p>}
            <div className="bar"><span style={{ width: `${lv.required ? (lv.finished / lv.required) * 100 : 0}%` }} /></div>

            <h3>{L('Lessons', 'الدروس')}</h3>
            {lv.lessons.map((ls, i) => <LessonView key={ls.id} n={i + 1} ls={ls} disabled={lv.state === 'locked'} onDone={() => run(() => api<Result>(`/lessons/${ls.id}/complete`, { body: {} }))} />)}

            <h3>{L('Challenge', 'التحدي')}</h3>
            {lv.tasks.map((tk) => <TaskView key={tk.id} tk={tk} onSubmit={(s) => run(() => api<Result>(`/tasks/${tk.id}/submit`, { body: { submission: s } }))} />)}
          </aside>
        </div>
      )}

      {celebrate && (
        <div className="modal-wrap" onClick={() => setCelebrate(null)}>
          <div className="modal glass celebrate" onClick={(e) => e.stopPropagation()}>
            <div className="burst" aria-hidden>{celebrate.course ? '🏅' : '⭐'}</div>
            <h2>{celebrate.course ? L('You finished the whole course!', 'خلّصت المجال كله!') : L('Level complete!', 'المستوى خلص!')}</h2>
            <p>{celebrate.course ? L('+200 XP and 3 stars. Your certificate is in Achievements.', '+200 نقطة و3 نجوم. شهادتك في الإنجازات.') : L('+50 XP. The next point on the map is now open.', '+50 نقطة. النقطة الجاية على الخريطة اتفتحت.')}</p>
            <div className="row center">
              {celebrate.cert && <Link className="btn gold" to={`/certificate/${celebrate.cert}`}>{L('View certificate', 'اعرض الشهادة')}</Link>}
              <button className="btn ghost" onClick={() => setCelebrate(null)}>{L('Continue', 'كمّل')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LessonView({ ls, n, onDone, disabled }: { ls: Lesson; n: number; onDone: () => void; disabled: boolean }) {
  const { L, t } = useApp();
  const [open, setOpen] = useState(false);
  const embed = ls.videoUrl ? embedUrl(ls.videoUrl, ls.startSec, ls.endSec) : null;
  const mins = ls.startSec != null && ls.endSec != null ? Math.round((ls.endSec - ls.startSec) / 60) : ls.durationMin;
  return (
    <div className={`lesson ${ls.done ? 'done' : ''}`}>
      <button className="lesson-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="lesson-n">{ls.done ? '✓' : n}</span>
        <span>
          <b>{t(ls.title)}</b>
          <small>{ls.ready ? (mins ? `${mins} ${L('min', 'دقيقة')}` : '') : L('Content coming soon', 'المحتوى هيتضاف قريبًا')}</small>
        </span>
      </button>
      {open && (
        <div className="lesson-body">
          {t(ls.goal) && <p><b>{L('Goal', 'الهدف')}:</b> {t(ls.goal)}</p>}
          {embed && <div className="video"><iframe src={embed} title={t(ls.title)} allow="encrypted-media; picture-in-picture; fullscreen" loading="lazy" /></div>}
          {ls.videoUrl && !embed && <a className="btn ghost sm" href={ls.videoUrl} target="_blank" rel="noopener">{L('Open the video', 'افتح الفيديو')} ↗</a>}
          {t(ls.body) && <div className="lesson-text">{t(ls.body)}</div>}
          {ls.source && <p className="muted small">{L('Source', 'المصدر')}: {ls.source}</p>}
          {!ls.ready && <p className="muted">{L('This lesson has no content yet. It will be added by the MAWTEN team.', 'الدرس ده لسه مفيهوش محتوى. فريق موطن هيضيفه.')}</p>}
          {ls.ready && !ls.done && <button className="btn gold sm" disabled={disabled} onClick={onDone}>{L('Mark as done', 'خلّصته')}</button>}
        </div>
      )}
    </div>
  );
}

function TaskView({ tk, onSubmit }: { tk: Task; onSubmit: (s: string) => void }) {
  const { L, t } = useApp();
  const [text, setText] = useState(tk.submission);
  return (
    <div className={`task ${tk.done ? 'done' : ''}`}>
      <b>{tk.done ? '✓ ' : ''}{t(tk.title)}</b>
      {t(tk.prompt) && <p>{t(tk.prompt)}</p>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={4000} placeholder={L('Describe what you built, or paste a link to your work…', 'اكتب عملت إيه، أو حط رابط لشغلك…')} />
      <button className="btn gold sm" disabled={text.trim().length < 10} onClick={() => onSubmit(text)}>{tk.done ? L('Update', 'تحديث') : L('Submit', 'تسليم')}</button>
    </div>
  );
}

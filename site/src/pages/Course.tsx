import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError, type Bi } from '../lib/api';
import { sfx } from '../lib/sound';
import YouTubePlayer, { youtubeId } from '../components/YouTubePlayer';
import LessonGuide, { type Guide } from '../components/LessonGuide';

interface Lesson { id: number; title: Bi; goal: Bi; body: Bi; videoUrl: string | null; startSec: number | null; endSec: number | null; durationMin: number | null; source: string | null; ready: boolean; done: boolean; guide: Guide | null }
interface Task { id: number; title: Bi; prompt: Bi; done: boolean; submission: string }
export interface Level { id: number; idx: number; state: 'done' | 'open' | 'locked'; finished: number; required: number; title: Bi; goal: Bi; lessons: Lesson[]; tasks: Task[] }
interface CourseData { course: { slug: string; title: Bi; desc: Bi; map: string | null; sourceNote: string }; complete: boolean; certificate: string | null; levels: Level[] }
interface Result { levelCompleted: boolean; courseCompleted: boolean; certificate: { code: string } | null }

/** Where the learner stopped in each course (level index), so the page reopens there. */
const savedKey = (slug: string) => `mawten.course.${slug}`;

export default function Course() {
  const { slug = '' } = useParams();
  const { L, t, refreshUser, toast } = useApp();
  const [data, setData] = useState<CourseData | null>(null);
  const [missing, setMissing] = useState(false);
  const [selId, setSelId] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<{ course: boolean; cert: string | null; next: Level | null } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => api<CourseData>(`/courses/${slug}`).then((d) => { setData(d); return d; }), [slug]);
  useEffect(() => {
    setSelId(null);
    load().catch(() => setMissing(true));
  }, [load]);

  // Reopen the level the learner was on (if it is still open), else the first unfinished one.
  useEffect(() => {
    if (!data || selId != null) return;
    const saved = Number(localStorage.getItem(savedKey(slug)));
    const byIdx = data.levels.find((l) => l.idx === saved && l.state !== 'locked');
    const firstOpen = data.levels.find((l) => l.state === 'open');
    setSelId((byIdx || firstOpen || data.levels[data.levels.length - 1])?.id ?? null);
  }, [data, selId, slug]);

  const lv = data?.levels.find((l) => l.id === selId) || null;
  useEffect(() => {
    if (lv) localStorage.setItem(savedKey(slug), String(lv.idx));
  }, [lv?.idx, slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (l: Level, scroll = true) => {
    if (l.state === 'locked') {
      sfx.error();
      toast(L('Finish the previous level first.', 'خلّص المستوى اللي قبله الأول.'), 'info');
      return;
    }
    sfx.open();
    setSelId(l.id);
    if (scroll) topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const run = async (fn: () => Promise<Result>) => {
    try {
      const r = await fn();
      const d = await load();
      refreshUser();
      const here = d.levels.find((l) => l.id === selId);
      const next = here ? d.levels.find((l) => l.idx === here.idx + 1) || null : null;
      if (r.courseCompleted) {
        sfx.success();
        setCelebrate({ course: true, cert: r.certificate?.code ?? null, next: null });
      } else if (r.levelCompleted) {
        sfx.success();
        setCelebrate({ course: false, cert: null, next });
      } else sfx.pop();
    } catch (e) {
      sfx.error();
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  if (missing) return <div className="page"><p>{L('Course not found.', 'المجال ده مش موجود.')}</p><Link to="/app/learn">←</Link></div>;
  if (!data) return <div className="page"><span className="spinner" /></div>;

  const total = data.levels.reduce((s, l) => s + l.required, 0);
  const finished = data.levels.reduce((s, l) => s + l.finished, 0);
  const pct = data.complete ? 100 : total ? Math.round((finished / total) * 100) : 0;
  const doneCount = data.levels.filter((l) => l.state === 'done').length;

  return (
    <div className="page course">
      <header className="course-head glass" style={data.course.map ? { ['--cover' as string]: `url(${data.course.map})` } : undefined}>
        <div className="course-head-text">
          <Link to="/app/learn" className="back">← {L('All fields', 'كل المجالات')}</Link>
          <h1>{t(data.course.title)}</h1>
          <p className="lead">{t(data.course.desc)}</p>
          {data.course.sourceNote && <p className="note">ℹ️ {data.course.sourceNote}</p>}
        </div>
        <div className="course-progress" aria-label={L('Course progress', 'تقدّمك في المجال')}>
          <div className="ring" style={{ ['--p' as string]: pct }}><span>{pct}%</span></div>
          <small>{doneCount}/{data.levels.length} {L('levels done', 'مستويات خلصت')}</small>
          {data.certificate && <Link className="btn gold sm" to={`/certificate/${data.certificate}`}>{L('Certificate', 'الشهادة')}</Link>}
        </div>
      </header>

      <LevelNav levels={data.levels} selId={selId} onPick={(l) => choose(l, false)} />

      <div ref={topRef} className="level-anchor" />
      {lv && <LevelView key={lv.id} lv={lv} count={data.levels.length} next={data.levels.find((l) => l.idx === lv.idx + 1) || null} prev={data.levels.find((l) => l.idx === lv.idx - 1) || null} onGo={choose} run={run} />}

      {celebrate && (
        <div className="modal-wrap" onClick={() => setCelebrate(null)}>
          <div className="modal glass celebrate" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="burst" aria-hidden>{celebrate.course ? '🏅' : '⭐'}</div>
            <h2>{celebrate.course ? L('You finished the whole course!', 'خلّصت المجال كله!') : L('Level complete!', 'المستوى خلص!')}</h2>
            <p>{celebrate.course ? L('+200 XP and 3 stars. Your certificate is in Achievements.', '+200 نقطة و3 نجوم. شهادتك في الإنجازات.') : L('+50 XP. The next level is now open.', '+50 نقطة. المستوى اللي بعده اتفتح.')}</p>
            <div className="row center">
              {celebrate.cert && <Link className="btn gold" to={`/certificate/${celebrate.cert}`}>{L('View certificate', 'اعرض الشهادة')}</Link>}
              {celebrate.next && (
                <button className="btn gold" onClick={() => { const n = celebrate.next!; setCelebrate(null); choose(n); }}>
                  {L('Next level', 'المستوى التالي')} <span aria-hidden>{L('›', '‹')}</span>
                </button>
              )}
              <button className="btn ghost" onClick={() => setCelebrate(null)}>{L('Stay here', 'خليك هنا')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** The levels of a course as a path of numbered steps: done ✓, current, open, locked 🔒. */
function LevelNav({ levels, selId, onPick }: { levels: Level[]; selId: number | null; onPick: (l: Level) => void }) {
  const { L, t } = useApp();
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.lvl.sel')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [selId]);
  return (
    <nav className="level-nav glass" aria-label={L('Levels', 'المستويات')}>
      <ol ref={ref}>
        {levels.map((l) => {
          const label = l.state === 'done' ? L('done', 'خلص') : l.state === 'open' ? L('in progress', 'شغّال عليه') : L('locked', 'مقفول');
          return (
            <li key={l.id} className={`lvl ${l.state} ${selId === l.id ? 'sel' : ''}`}>
              <button onClick={() => onPick(l)} aria-current={selId === l.id ? 'step' : undefined} aria-label={`${L('Level', 'المستوى')} ${l.idx + 1}: ${t(l.title)} — ${label}`}>
                <span className="lvl-dot">{l.state === 'done' ? '✓' : l.state === 'locked' ? '🔒' : l.idx + 1}</span>
                <span className="lvl-text">
                  <small>{L('Level', 'المستوى')} {l.idx + 1}</small>
                  <b>{t(l.title)}</b>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** One level: the video lesson with its explanation, the challenge, and the way on to the next level. */
function LevelView({ lv, count, next, prev, onGo, run }: { lv: Level; count: number; next: Level | null; prev: Level | null; onGo: (l: Level) => void; run: (fn: () => Promise<Result>) => void }) {
  const { L, t } = useApp();
  const lessons = lv.lessons.filter((l) => l.ready);
  const [lessonId, setLessonId] = useState(lessons[0]?.id);
  const ls = lessons.find((l) => l.id === lessonId) || lessons[0];
  const lessonsDone = lessons.length > 0 && lessons.every((l) => l.done);
  const tasksDone = lv.tasks.every((tk) => tk.done);
  const locked = lv.state === 'locked';
  const levelPct = lv.state === 'done' ? 100 : lv.required ? Math.round((lv.finished / lv.required) * 100) : 0;

  const steps = [
    { done: lessonsDone, en: 'Watch & understand', ar: 'اتفرّج وافهم' },
    { done: tasksDone, en: 'Do the challenge', ar: 'نفّذ التحدي' },
    { done: lv.state === 'done', en: 'Next level', ar: 'المستوى التالي' },
  ];

  return (
    <article className="level-view">
      <header className="level-head">
        <div>
          <span className="eyebrow">{L('Level', 'المستوى')} {lv.idx + 1} {L('of', 'من')} {count}</span>
          <h2>{t(lv.title)}</h2>
          {t(lv.goal) && <p className="lead">{t(lv.goal)}</p>}
        </div>
        <ol className="level-steps" aria-label={L('Steps in this level', 'خطوات المستوى')}>
          {steps.map((s, i) => <li key={i} className={s.done ? 'done' : ''}><span>{s.done ? '✓' : i + 1}</span>{L(s.en, s.ar)}</li>)}
        </ol>
        <div className="level-bar" aria-label={`${levelPct}%`}>
          <div className="bar"><span style={{ width: `${levelPct}%` }} /></div>
          <small>{levelPct}% {L('of this level', 'من المستوى ده')}</small>
        </div>
      </header>

      {locked && <p className="note">🔒 {L('This level opens when you finish the one before it.', 'المستوى ده بيفتح لما تخلّص اللي قبله.')}</p>}

      {lessons.length > 1 && (
        <div className="tabs scroll" role="tablist" aria-label={L('Lessons', 'الدروس')}>
          {lessons.map((l, i) => (
            <button key={l.id} role="tab" aria-selected={l.id === ls?.id} className={l.id === ls?.id ? 'on' : ''} onClick={() => setLessonId(l.id)}>
              {l.done ? '✓ ' : `${i + 1}. `}{t(l.title)}
            </button>
          ))}
        </div>
      )}

      {ls ? <LessonBlock ls={ls} locked={locked} onDone={() => run(() => api<Result>(`/lessons/${ls.id}/complete`, { body: {} }))} /> : (
        <p className="muted glass card">{L('The lesson for this level will be added soon.', 'درس المستوى ده هيتضاف قريب.')}</p>
      )}

      {lv.tasks.length > 0 && (
        <section className="challenge glass">
          <div className="challenge-head">
            <span className="challenge-icon" aria-hidden>🛠️</span>
            <div>
              <span className="eyebrow">{L('Level challenge', 'تحدي المستوى')}</span>
              <h2>{L('Put it into practice', 'طبّق اللي اتعلمته')}</h2>
            </div>
          </div>
          {lv.tasks.map((tk) => <TaskView key={tk.id} tk={tk} locked={locked} onSubmit={(s) => run(() => api<Result>(`/tasks/${tk.id}/submit`, { body: { submission: s } }))} />)}
        </section>
      )}

      <footer className="level-foot">
        {prev ? <button className="btn ghost" onClick={() => onGo(prev)}>{L('‹ Previous level', 'المستوى السابق ›')}</button> : <span />}
        {next ? (
          lv.state === 'done' ? (
            <button className="btn gold lg next-level" onClick={() => onGo(next)}>{L('Next level', 'المستوى التالي')} <span aria-hidden>{L('›', '‹')}</span></button>
          ) : (
            <span className="level-hint">
              {!lessonsDone ? L('Finish the lesson, then the challenge, to open the next level.', 'خلّص الدرس وبعده التحدي عشان المستوى الجاي يفتح.') : L('One step left: submit the challenge.', 'فاضل خطوة واحدة: سلّم التحدي.')}
            </span>
          )
        ) : lv.state === 'done' ? (
          <span className="level-hint done">🏅 {L('You finished the last level of this field.', 'خلّصت آخر مستوى في المجال ده.')}</span>
        ) : <span />}
      </footer>
    </article>
  );
}

function LessonBlock({ ls, locked, onDone }: { ls: Lesson; locked: boolean; onDone: () => void }) {
  const { L, t } = useApp();
  const id = youtubeId(ls.videoUrl);
  const mins = ls.startSec != null && ls.endSec != null ? Math.round((ls.endSec - ls.startSec) / 60) : ls.durationMin;
  return (
    <div className="lesson-grid">
      <div className="lesson-media">
        {id ? (
          <YouTubePlayer id={id} title={t(ls.title)} start={ls.startSec} end={ls.endSec} />
        ) : ls.videoUrl ? (
          <a className="btn ghost" href={ls.videoUrl} target="_blank" rel="noopener">{L('Open the video', 'افتح الفيديو')} ↗</a>
        ) : null}
        <div className="lesson-meta">
          <div>
            <b>{t(ls.title)}</b>
            <small>
              {ls.source && <>▶ {ls.source}</>}
              {mins ? <> · {mins} {L('min', 'دقيقة')}</> : null}
            </small>
          </div>
          {id && <a className="btn link" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener">{L('Watch on YouTube', 'اتفرّج على يوتيوب')} ↗</a>}
        </div>
        {ls.done ? (
          <p className="lesson-done">✓ {L('Lesson done', 'الدرس خلص')}</p>
        ) : (
          <button className="btn gold" disabled={locked} onClick={onDone}>✓ {L('I watched and understood the lesson', 'اتفرّجت وفهمت الدرس')}</button>
        )}
      </div>
      <LessonGuide title={t(ls.title)} guide={ls.guide} fallback={t(ls.body)} />
    </div>
  );
}

function TaskView({ tk, onSubmit, locked }: { tk: Task; onSubmit: (s: string) => void; locked: boolean }) {
  const { L, t } = useApp();
  const [text, setText] = useState(tk.submission);
  return (
    <div className={`task ${tk.done ? 'done' : ''}`}>
      <b>{tk.done ? '✓ ' : ''}{t(tk.title)}</b>
      {t(tk.prompt) && <p>{t(tk.prompt)}</p>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={4000} disabled={locked} placeholder={L('Describe what you built, or paste a link to your work…', 'اكتب عملت إيه، أو حط رابط لشغلك…')} />
      <div className="row-between">
        <small className="muted">{text.trim().length < 10 ? L('At least 10 characters.', '10 حروف على الأقل.') : ''}</small>
        <button className="btn gold sm" disabled={locked || text.trim().length < 10} onClick={() => onSubmit(text)}>{tk.done ? L('Update', 'تحديث') : L('Submit', 'تسليم')}</button>
      </div>
    </div>
  );
}

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api, type Bi } from '../lib/api';
import { CHARACTERS } from '../lib/characters';
import { asset } from '../lib/asset';
import { sfx } from '../lib/sound';
import Tree from './Tree';
import { RULES } from '../pages/Community';

/**
 * "What's in this section?" — opens a section as a live preview built from the site's real parts and real data
 * (courses, levels, videos, games), with a numbered explanation of every part. Used on the welcome page and on
 * each section's own page.
 */

export type SectionKey = 'home' | 'games' | 'learn' | 'plan' | 'todo' | 'community' | 'achievements';
type T2 = [en: string, ar: string];
interface Part { title: T2; text: T2 }
interface SectionDef { icon: string; title: T2; tagline: T2; to: string; parts: Part[]; Stage: () => JSX.Element }

/* ---------- live data (no sign-in needed) ---------- */
interface CourseLite { slug: string; track: string; title: Bi; levels: number }
interface LevelLite { idx: number; title: Bi; lessons: { videoUrl: string | null; title: Bi; source: string | null; guide: { ar: { idea: string; points: string[] }; en: { idea: string; points: string[] } } | null }[]; tasks: { title: Bi }[] }
interface GameLite { id: string; title: Bi; desc: Bi; skills: { ar: string[]; en: string[] } }

const FIELD_ICONS: Record<string, string> = { design: '🎨', programming: '💻', marketing: '📣', gamedev: '🕹️', business: '🚀', ai: '🤖' };
const ytId = (u: string | null) => (u ? (u.match(/[?&]v=([\w-]{11})/) || [])[1] || '' : '');

/** The detective game's cases, as listed in the game itself (game/src/cases/index.ts). */
const CASES = [
  { n: '001', title: ['The Party Murder', 'قتيل الحفل'] as T2, level: ['Inspector', 'مفتش'] as T2 },
  { n: '002', title: ['The Missing Royal Gem', 'جوهرة الملك المفقودة'] as T2, level: ['Medium to hard', 'متوسطة إلى عالية'] as T2 },
  { n: '003', title: ['The Secret of the Locked Room', 'سر الغرفة المغلقة'] as T2, level: ['Hard', 'عالية'] as T2 },
  { n: '004', title: ['Classified', 'سرّي'] as T2, level: ['Coming soon', 'قريبًا'] as T2, soon: true },
];

/* ---------- the numbered, clickable parts of a stage ---------- */
const PartCtx = createContext<{ on: number; set: (n: number) => void; titles: string[] }>({ on: 0, set: () => {}, titles: [] });
function P({ i, children, className = '' }: { i: number; children: ReactNode; className?: string }) {
  const { on, set, titles } = useContext(PartCtx);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (on === i) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [on, i]);
  return (
    <div
      ref={ref}
      className={`sg-part ${on === i ? 'on' : 'off'} ${className}`}
      onClick={(e) => { e.stopPropagation(); set(i); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(i); } }}
      role="button"
      tabIndex={0}
      aria-pressed={on === i}
      aria-label={`${i + 1}. ${titles[i]}`}
    >
      <span className="sg-num" aria-hidden>{i + 1}</span>
      {children}
    </div>
  );
}

/* ---------- stages ---------- */
function HomeStage() {
  const { L, t, prefs, user } = useApp();
  const c = CHARACTERS[prefs.companion || 'omar'];
  const [course, setCourse] = useState<CourseLite | null>(null);
  useEffect(() => { api<{ courses: CourseLite[] }>('/courses').then((r) => setCourse(r.courses[0] ?? null)).catch(() => {}); }, []);
  const xp = user?.xp ?? 0;
  return (
    <div className="sg-home">
      <P i={0} className="sg-card sg-hero">
        <div><small className="eyebrow">{L('Welcome', 'أهلًا بيك')}</small><b>{L('What will you build today?', 'هتعمل إيه النهارده؟')}</b><span className="sg-btn gold">{L(`Talk to ${c.name.en}`, `كلّم ${c.name.ar}`)}</span></div>
        <img src={c.img} alt="" />
      </P>
      <P i={1} className="sg-card">
        <b>{L('Your progress', 'تقدّمك')}</b>
        <div className="sg-stats"><span><b>{user?.level ?? 1}</b>{L('Level', 'المستوى')}</span><span><b>{xp}</b>XP</span><span><b>{user?.stars ?? 0}★</b>{L('Stars', 'نجوم')}</span></div>
        <div className="bar"><span style={{ width: `${(xp % 500) / 5 || 8}%` }} /></div>
      </P>
      <P i={2} className="sg-card">
        <b>{L('Continue', 'كمّل من مكانك')}</b>
        <small>{course ? `${t(course.title)} — ${L('Level', 'المستوى')} 1` : '…'}</small>
        <div className="bar"><span style={{ width: '30%' }} /></div>
        <span className="sg-btn gold">{L('Continue the lesson', 'كمّل الدرس')}</span>
      </P>
      <P i={3} className="sg-card sg-tree"><b>{L('Your tree', 'شجرتك')}</b><Tree growth={6} target={10} size={86} /></P>
      <P i={4} className="sg-card sg-quick">
        {['🎮', '📚', '💬', '🌳', '✅', '🏆'].map((x) => <span key={x}>{x}</span>)}
      </P>
    </div>
  );
}

function GamesStage() {
  const { L, t } = useApp();
  const [game, setGame] = useState<GameLite | null>(null);
  useEffect(() => { api<{ games: GameLite[] }>('/games').then((r) => setGame(r.games[0] ?? null)).catch(() => {}); }, []);
  return (
    <div className="sg-games">
      <P i={0} className="sg-card sg-gameicon">
        <img src={asset('media/games/detective.webp')} alt="" />
        <b>{game ? t(game.title) : '…'}</b>
        <small>☆☆☆</small>
      </P>
      <P i={1} className="sg-card sg-cases">
        {CASES.map((c) => (
          <div key={c.n} className={c.soon ? 'soon' : ''}><span>{c.n}</span><b>{L(...c.title)}</b><small>{L(...c.level)}</small></div>
        ))}
      </P>
      <P i={2} className="sg-card sg-tools">
        {[['📁', ['Case file', 'ملف القضية']], ['🗂️', ['Info cards', 'بطاقات المعلومات']], ['📌', ['Board', 'سبورة التحقيق']], ['🕵️', ['Suspects', 'المشتبه بهم']]].map(([i, n]) => (
          <span key={i as string}><em>{i as string}</em>{L(...(n as T2))}</span>
        ))}
      </P>
      <P i={3} className="sg-card sg-verdict">
        <b>{L('Accusation → verdict', 'الاتهام ← الحكم')}</b>
        <span className="sg-stars">★★★</span>
        <small>{L('850+ points', '850+ نقطة')} · ★★ 650+ · ★ {L('right suspect', 'المتهم الصح')}</small>
      </P>
      <P i={4} className="sg-card sg-cert"><span>📜</span><b>{L('Certificate + stars saved', 'شهادة + نجوم بتتحفظ')}</b>{game && <small>{game.skills ? L(game.skills.en.join(' · '), game.skills.ar.join(' · ')) : ''}</small>}</P>
    </div>
  );
}

function LearnStage() {
  const { L, t, lang } = useApp();
  const [courses, setCourses] = useState<CourseLite[]>([]);
  const [slug, setSlug] = useState('');
  const [levels, setLevels] = useState<LevelLite[]>([]);
  const { set } = useContext(PartCtx);
  useEffect(() => { api<{ courses: CourseLite[] }>('/courses').then((r) => { setCourses(r.courses); setSlug((s) => s || r.courses[0]?.slug || ''); }).catch(() => {}); }, []);
  useEffect(() => { if (slug) api<{ levels: LevelLite[] }>(`/courses/${slug}`).then((r) => setLevels(r.levels)).catch(() => {}); }, [slug]);
  const lv = levels[0];
  const ls = lv?.lessons.find((l) => l.videoUrl) ?? lv?.lessons[0];
  const vid = ytId(ls?.videoUrl ?? null);
  const guide = ls?.guide ? (lang === 'ar' ? ls.guide.ar : ls.guide.en) : null;
  return (
    <div className="sg-learn">
      <P i={0} className="sg-card sg-fields">
        {courses.map((c) => (
          <button key={c.slug} className={c.slug === slug ? 'on' : ''} onClick={(e) => { e.stopPropagation(); setSlug(c.slug); set(0); sfx.click(); }}>
            <span>{FIELD_ICONS[c.track] || '📘'}</span>{t(c.title)}
          </button>
        ))}
      </P>
      <P i={1} className="sg-card sg-levels">
        {levels.map((l, n) => <span key={l.idx} className={n === 0 ? 'cur' : n === 1 ? '' : 'lock'}><i>{n === 0 ? 1 : n === 1 ? 2 : '🔒'}</i>{t(l.title)}</span>)}
      </P>
      <P i={2} className="sg-card sg-video">
        {vid ? <img src={`https://i.ytimg.com/vi/${vid}/mqdefault.jpg`} alt="" /> : <div className="sg-video-blank" />}
        <span className="sg-play">▶</span>
        {ls && <small>{t(ls.title)}{ls.source ? ` · ${ls.source}` : ''}</small>}
      </P>
      <P i={3} className="sg-card sg-guide">
        <div className="sg-tabs">{['💡', '📌', '📖', '🧪', '✅'].map((x, n) => <span key={x} className={n === 0 ? 'on' : ''}>{x}</span>)}</div>
        <p>{guide?.idea ?? '…'}</p>
      </P>
      <P i={4} className="sg-card sg-task"><b>🛠️ {L('Level challenge', 'تحدي المستوى')}</b><small>{lv?.tasks[0] ? t(lv.tasks[0].title) : '…'}</small></P>
      <P i={5} className="sg-card sg-next">
        <div className="ring" style={{ ['--p' as string]: 20 }}><span>20%</span></div>
        <span className="sg-btn gold">{L('Next level', 'المستوى التالي')} {L('›', '‹')}</span>
      </P>
    </div>
  );
}

function PlanStage() {
  const { L } = useApp();
  return (
    <div className="sg-plan">
      <P i={0} className="sg-card sg-tree"><Tree growth={7} target={10} size={110} /><b>70%</b></P>
      <P i={1} className="sg-card"><b>{L('Levels in progress', 'المستويات اللي شغال عليها')}</b><ul className="sg-checks"><li className="done">{L('Lesson', 'درس')} 1</li><li>{L('Challenge', 'التحدي')}</li></ul></P>
      <P i={2} className="sg-card"><b>{L('Goals', 'الأهداف')}</b><div className="sg-input">{L('A new goal…', 'هدف جديد…')} <em>📅</em></div></P>
      <P i={3} className="sg-card sg-garden"><b>{L('Your garden', 'جنينتك')}</b><div>{[1, 2, 3].map((s) => <Tree key={s} growth={10} target={10} species={s} size={46} />)}</div></P>
    </div>
  );
}

function TodoStage() {
  const { L } = useApp();
  return (
    <div className="sg-todo">
      <P i={0} className="sg-card"><div className="sg-input">{L('What do you need to do?', 'محتاج تعمل إيه؟')}</div><div className="sg-input sm">{L('Details (optional)', 'تفاصيل (اختياري)')}</div></P>
      <P i={1} className="sg-card sg-row"><span>📅 {L('Due', 'الميعاد')}</span><span>☑ {L('Add to study plan', 'ضيفها للخطة الدراسية')}</span><span className="sg-btn gold">{L('Add task', 'ضيف المهمة')}</span></P>
      <P i={2} className="sg-card sg-row"><span className="sg-pill on">{L('Remaining', 'المتبقي')}</span><span className="sg-pill">{L('Done', 'المنجز')}</span><span className="sg-pill">{L('All', 'الكل')}</span></P>
      <P i={3} className="sg-card sg-todoitem"><span className="sg-check">✓</span><div><b>{L('Revise chapter 3', 'مراجعة الفصل التالت')}</b><small>{L('Tomorrow', 'بكرة')} · <i className="tag">{L('Study plan', 'الخطة')}</i></small></div><span>✏️ 🗑</span></P>
    </div>
  );
}

function CommunityStage() {
  const { L } = useApp();
  return (
    <div className="sg-community">
      <P i={0} className="sg-card sg-chat"><b>💬 {L('Community chat', 'شات المجتمع')}</b><div className="sg-bubbles"><span /><span className="me" /><span /></div><small>⤢ {L('Full screen', 'ملء الشاشة')}</small></P>
      <P i={1} className="sg-card"><b>{L('MAWTEN on Discord', 'موطن على ديسكورد')}</b><span className="sg-btn gold">{L('Join the Discord', 'ادخل ديسكورد')} ↗</span></P>
      <P i={2} className="sg-card"><b>{L('Community rules', 'قواعد المجتمع')}</b><ul className="sg-checks">{RULES.slice(0, 2).map(([en, ar]) => <li key={en}>{L(en, ar)}</li>)}</ul></P>
      <P i={3} className="sg-card"><b>{L('Report a problem', 'بلّغ عن مشكلة')}</b><div className="sg-input">{L('Bullying or harassment', 'تنمر أو مضايقة')} ▾</div></P>
    </div>
  );
}

function AchievementsStage() {
  const { L, user } = useApp();
  return (
    <div className="sg-ach">
      <P i={0} className="sg-card sg-row"><span className="sg-lvl">{user?.level ?? 1}</span><span><b>{user?.xp ?? 0}</b> XP</span><span><b>{user?.stars ?? 0}★</b></span><span><b>0</b> {L('Certificates', 'شهادات')}</span></P>
      <P i={1} className="sg-card sg-badges">{['📘', '🛠️', '🪜', '🏆', '🕵️', '🌳', '✅', '🧭'].map((b, n) => <span key={b} className={n < 2 ? 'earned' : ''}>{b}</span>)}</P>
      <P i={2} className="sg-card sg-cert"><span>📜</span><b>{L('Certificates', 'الشهادات')}</b><small>{L('Print it or share its link', 'اطبعها أو شارك رابطها')}</small></P>
      <P i={3} className="sg-card"><b>{L('Points history', 'سجل النقاط')}</b><ul className="sg-checks"><li>+10 {L('lesson', 'درس')}</li><li>+25 {L('challenge', 'تحدي')}</li><li>+50 {L('level', 'مستوى')}</li></ul></P>
    </div>
  );
}

/* ---------- what every section contains (text matches what each page really does) ---------- */
export const SECTIONS: Record<SectionKey, SectionDef> = {
  home: {
    icon: '🏠', title: ['Home', 'الرئيسية'], tagline: ['Your base: where you are and what to do next.', 'قاعدتك: إنت فين ودورك تعمل إيه بعد كده.'], to: '/app', Stage: HomeStage,
    parts: [
      { title: ['Your companion', 'رفيقك'], text: ['The companion you chose greets you. “Talk to…” opens a chat where you can ask by voice or text, any time.', 'الرفيق اللي اخترته بيرحب بيك. زرار "كلّم…" بيفتح شات تسأله فيه بالصوت أو الكتابة في أي وقت.'] },
      { title: ['Your progress', 'تقدّمك'], text: ['Your level, XP and stars. Every 500 XP is a new level; the bar shows how close the next one is.', 'مستواك ونقاطك ونجومك. كل 500 نقطة = مستوى جديد، والشريط بيوريك فاضلك قد إيه.'] },
      { title: ['Continue', 'كمّل من مكانك'], text: ['The level you are working on right now. One tap takes you back to the same lesson.', 'المستوى اللي شغال عليه دلوقتي. ضغطة واحدة ترجّعك لنفس الدرس.'] },
      { title: ['Your tree', 'شجرتك'], text: ['A tree that grows with every lesson, challenge and task you finish in your study plan.', 'شجرة بتكبر مع كل درس وتحدي ومهمة بتخلّصها في خطتك الدراسية.'] },
      { title: ['Shortcuts', 'اختصارات'], text: ['Quick tiles to every section: games, learning, community, plan, to-do and achievements.', 'مربعات سريعة لكل الأقسام: الألعاب، التعلم، المجتمع، الخطة، المهام، والإنجازات.'] },
    ],
  },
  games: {
    icon: '🎮', title: ['Games', 'الألعاب'], tagline: ['Games that train how you think.', 'ألعاب بتدرّب طريقة تفكيرك.'], to: '/app/games', Stage: GamesStage,
    parts: [
      { title: ['The game icon', 'أيقونة اللعبة'], text: ['Tap the icon to play inside MAWTEN, or open it full screen. Your best stars show under the icon.', 'اضغط الأيقونة تلعب جوه موطن، أو افتحها شاشة كاملة. أحسن نجوم جبتها بتظهر تحت الأيقونة.'] },
      { title: ['Cases = levels', 'القضايا = المستويات'], text: ['Detective Files has cases of rising difficulty: 001 Inspector, 002 medium to hard, 003 hard — and 004 is on its way.', 'ملفات المحقق فيها قضايا صعوبتها بتزيد: 001 مفتش، 002 متوسطة لعالية، 003 عالية — و004 جاية قريب.'] },
      { title: ['How you investigate', 'إزاي بتحقق'], text: ['After the narrated story you open the case file (documents), read the info cards, link clues on the board with strings and notes, and study the suspects.', 'بعد القصة المحكية بتفتح ملف القضية (المستندات)، تقرا بطاقات المعلومات، تربط الأدلة على السبورة بخيوط وملاحظات، وتدرس المشتبه بهم.'] },
      { title: ['Accusation & stars', 'الاتهام والنجوم'], text: ['Name the culprit. The right suspect closes the case; your score gives 1 to 3 stars. A wrong accusation never earns stars.', 'سمّي المتهم. المتهم الصح بيقفل القضية، ونقاطك بتحدد من نجمة لـ 3 نجوم. الاتهام الغلط مابياخدش نجوم.'] },
      { title: ['Result saved', 'النتيجة بتتحفظ'], text: ['When you file the final report the result is saved to your account, with a certificate in Achievements when you pass.', 'لما تسلّم التقرير النهائي النتيجة بتتحفظ في حسابك، ولو نجحت بتاخد شهادة في الإنجازات.'] },
    ],
  },
  learn: {
    icon: '📚', title: ['Learning', 'التعلم'], tagline: ['Six fields, each split into levels with a real video lesson.', 'ست مجالات، كل مجال متقسّم لمستويات فيها درس فيديو حقيقي.'], to: '/app/learn', Stage: LearnStage,
    parts: [
      { title: ['Pick a field', 'اختار مجال'], text: ['Design, programming (Python & JavaScript), marketing, game development, business and AI tools. Tap one here to preview its real levels.', 'تصميم، برمجة (بايثون وجافاسكريبت)، تسويق، تطوير ألعاب، بيزنس، وأدوات ذكاء اصطناعي. اضغط على واحد هنا تشوف مستوياته الحقيقية.'] },
      { title: ['Levels', 'المستويات'], text: ['Each field has 5 levels in order. Finished levels get ✓, the current one glows, and the next opens when you finish.', 'كل مجال فيه 5 مستويات بالترتيب. اللي خلص عليه ✓، والحالي منوّر، واللي بعده بيفتح لما تخلّص.'] },
      { title: ['The video lesson', 'درس الفيديو'], text: ['A real YouTube lesson chosen for the level, played right inside the page. You can also open it on YouTube.', 'درس حقيقي من يوتيوب مختار للمستوى، بيشتغل جوه الصفحة. وتقدر تفتحه على يوتيوب كمان.'] },
      { title: ['The explanation', 'الشرح'], text: ['Beside the video: the main idea, key points, terms with their meanings, practical examples and a quick summary — one tab each.', 'جنب الفيديو: الفكرة الأساسية، أهم النقاط، المصطلحات ومعانيها، أمثلة عملية، وملخص سريع — كل جزء في تبويب.'] },
      { title: ['The challenge', 'التحدي'], text: ['Each level ends with a small task you build yourself and submit (text or a link). Lesson +10 XP, challenge +25 XP.', 'كل مستوى بيخلص بمهمة صغيرة تنفذها بنفسك وتسلّمها (كلام أو رابط). الدرس +10 نقاط، والتحدي +25.'] },
      { title: ['Progress & next level', 'التقدّم والمستوى التالي'], text: ['The ring shows how much of the field you finished. Finish a level (+50 XP) and “Next level” appears; the page remembers where you stopped.', 'الدائرة بتوضح خلّصت قد إيه من المجال. خلّص مستوى (+50 نقطة) ويظهر زرار "المستوى التالي"، والصفحة بتفتكر وقفت فين.'] },
    ],
  },
  plan: {
    icon: '🌳', title: ['Study plan', 'الخطة الدراسية'], tagline: ['Everything you are working on, in one place.', 'كل اللي شغال عليه في مكان واحد.'], to: '/app/plan', Stage: PlanStage,
    parts: [
      { title: ['Growth tree', 'شجرة النمو'], text: ['Every item you finish grows your tree; the percentage shows how much of your plan is done.', 'كل حاجة تخلصها بتكبّر شجرتك، والنسبة بتوضح خلّصت قد إيه من خطتك.'] },
      { title: ['Levels in progress', 'المستويات الجارية'], text: ['The lessons and challenges of the levels you started, ticked off as you go.', 'دروس وتحديات المستويات اللي بدأتها، وبتتعلّم عليها وإنت ماشي.'] },
      { title: ['Goals', 'الأهداف'], text: ['Write your own goals with a target date and tick them off (+15 XP each).', 'اكتب أهدافك بتاريخ مستهدف وعلّم عليها لما تخلص (+15 نقطة).'] },
      { title: ['Your garden', 'جنينتك'], text: ['A completed tree joins your garden and a new seed is planted.', 'الشجرة اللي بتكمل بتنضم لجنينتك وبتتزرع بذرة جديدة.'] },
    ],
  },
  todo: {
    icon: '✅', title: ['To-Do', 'المهام'], tagline: ['Write it down, set a date, tick it off.', 'اكتبها، حدد ميعاد، وعلّم عليها.'], to: '/app/todo', Stage: TodoStage,
    parts: [
      { title: ['New task', 'مهمة جديدة'], text: ['A title and optional details for anything you need to do.', 'عنوان وتفاصيل اختيارية لأي حاجة محتاج تعملها.'] },
      { title: ['Date & plan', 'الميعاد والخطة'], text: ['Set a due date, and tick “Add to study plan” so finishing it grows your tree.', 'حدد ميعاد، وعلّم "ضيفها للخطة الدراسية" عشان لما تخلّصها شجرتك تكبر.'] },
      { title: ['Filters', 'التصفية'], text: ['Switch between remaining, done and all tasks.', 'بدّل بين المهام المتبقية والمنجزة والكل.'] },
      { title: ['A task', 'المهمة'], text: ['Tick the circle when done (+5 XP), edit with ✏️ or delete with 🗑. Late tasks get a red border.', 'علّم على الدايرة لما تخلص (+5 نقاط)، عدّل بـ ✏️ أو امسح بـ 🗑. المهمة المتأخرة إطارها بيبقى أحمر.'] },
    ],
  },
  community: {
    icon: '💬', title: ['Community', 'المجتمع'], tagline: ['Learn together on a moderated Discord.', 'اتعلموا سوا على ديسكورد مراقَب.'], to: '/app/community', Stage: CommunityStage,
    parts: [
      { title: ['Group chat', 'الشات الجماعي'], text: ['Write and reply to everyone right on the page, or open it full screen.', 'اكتب ورد على الكل من الصفحة نفسها، أو افتحه شاشة كاملة.'] },
      { title: ['MAWTEN on Discord', 'موطن على ديسكورد'], text: ['Join the server to share projects and ask for help (Discord requires age 13+).', 'ادخل السيرفر تشارك مشاريعك وتطلب مساعدة (ديسكورد بيشترط 13 سنة أو أكتر).'] },
      { title: ['Rules', 'القواعد'], text: ['Short rules that keep the community safe and kind.', 'قواعد قصيرة بتخلّي المجتمع آمن ومحترم.'] },
      { title: ['Report a problem', 'بلّغ عن مشكلة'], text: ['Choose a type (bullying, personal info, danger…) and describe it; the MAWTEN team reviews every report.', 'اختار النوع (تنمر، بيانات شخصية، خطر…) واكتب اللي حصل، وفريق موطن بيراجع كل بلاغ.'] },
    ],
  },
  achievements: {
    icon: '🏆', title: ['Achievements', 'الإنجازات'], tagline: ['Your XP, stars, badges and certificates.', 'نقاطك ونجومك وشاراتك وشهاداتك.'], to: '/app/achievements', Stage: AchievementsStage,
    parts: [
      { title: ['Your numbers', 'أرقامك'], text: ['Level, XP, stars, certificates and trees at a glance.', 'المستوى والنقاط والنجوم والشهادات والشجر في نظرة واحدة.'] },
      { title: ['Badges', 'الشارات'], text: ['8 badges, from your first lesson to junior detective. Grey ones are not earned yet.', '8 شارات، من أول درس لحد المحقق المبتدئ. الرمادي لسه ماخدتهوش.'] },
      { title: ['Certificates', 'الشهادات'], text: ['Finish a field or a game to get a certificate with its own code you can print or share.', 'خلّص مجال أو لعبة تاخد شهادة ليها كود خاص تطبعها أو تشاركها.'] },
      { title: ['Points history', 'سجل النقاط'], text: ['Every XP you earned and why.', 'كل نقطة كسبتها وجات منين.'] },
    ],
  },
};
export const SECTION_ORDER: SectionKey[] = ['home', 'games', 'learn', 'plan', 'todo', 'community', 'achievements'];

/* ---------- the dialog ---------- */
export default function SectionGuide({ section, onClose, onStart }: { section: SectionKey; onClose: () => void; onStart?: () => void }) {
  const { L, prefs } = useApp();
  const nav = useNavigate();
  const [key, setKey] = useState<SectionKey>(section);
  const [on, setOn] = useState(0);
  const s = SECTIONS[key];
  const titles = useMemo(() => s.parts.map((p) => L(...p.title)), [s, L]);
  useEffect(() => setOn(0), [key]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') setOn((n) => Math.min(s.parts.length - 1, n + 1));
      if (e.key === 'ArrowUp') setOn((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', k);
    document.body.classList.add('no-scroll');
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('no-scroll'); };
  }, [onClose, s.parts.length]);

  const part = s.parts[on];
  const set = (n: number) => { sfx.click(); setOn(n); };
  const open = () => {
    onClose();
    if (prefs.companion) nav(s.to);
    else onStart?.();
  };

  return createPortal(
    <div className="sg-wrap" onClick={onClose}>
      <div className="sg glass" role="dialog" aria-modal="true" aria-label={L(...s.title)} onClick={(e) => e.stopPropagation()}>
        <header className="sg-head">
          <div className="sg-sections" role="tablist" aria-label={L('Sections', 'الأقسام')}>
            {SECTION_ORDER.map((k) => (
              <button key={k} role="tab" aria-selected={k === key} className={k === key ? 'on' : ''} onClick={() => { sfx.click(); setKey(k); }}>
                <span aria-hidden>{SECTIONS[k].icon}</span> {L(...SECTIONS[k].title)}
              </button>
            ))}
          </div>
          <button className="sg-x" onClick={onClose} aria-label={L('Close', 'إغلاق')}>×</button>
        </header>

        <div className="sg-body" key={key}>
          <div className="sg-intro">
            <span className="sg-icon" aria-hidden>{s.icon}</span>
            <div><h2>{L(...s.title)}</h2><p>{L(...s.tagline)}</p></div>
          </div>
          <PartCtx.Provider value={{ on, set, titles }}>
            <div className="sg-stage" aria-label={L('Live preview — tap a part', 'معاينة حية — اضغط على أي جزء')}>
              <s.Stage />
            </div>
          </PartCtx.Provider>
          <aside className="sg-explain">
            <ol className="sg-steps">
              {s.parts.map((p, i) => (
                <li key={i} className={i === on ? 'on' : i < on ? 'seen' : ''}>
                  <button ref={i === on ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'center' }) : undefined} onClick={() => set(i)} aria-current={i === on ? 'step' : undefined}><span>{i + 1}</span>{L(...p.title)}</button>
                </li>
              ))}
            </ol>
            <div className="sg-card-text" key={on} aria-live="polite">
              <b>{on + 1}. {L(...part.title)}</b>
              <p>{L(...part.text)}</p>
            </div>
            <div className="sg-nav">
              <button className="btn ghost sm" disabled={on === 0} onClick={() => set(on - 1)}>{L('‹ Back', 'السابق ›')}</button>
              <small>{on + 1} / {s.parts.length}</small>
              {on < s.parts.length - 1
                ? <button className="btn ghost sm" onClick={() => set(on + 1)}>{L('Next ›', '‹ التالي')}</button>
                : <button className="btn gold sm" onClick={open}>{prefs.companion ? L(`Open ${s.title[0]}`, `افتح ${s.title[1]}`) : L('Start now', 'ابدأ دلوقتي')}</button>}
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** A small "Explain this section" button for a page header. */
export function ExplainButton({ section }: { section: SectionKey }) {
  const { L } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn ghost sm explain-btn" onClick={() => { sfx.open(); setOpen(true); }}>
        <span aria-hidden>🧭</span> {L('What’s in this section?', 'إيه اللي في القسم ده؟')}
      </button>
      {open && <SectionGuide section={section} onClose={() => setOpen(false)} />}
    </>
  );
}

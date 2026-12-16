import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api, type Bi, type User } from '../lib/api';
import { ExplainButton } from '../components/SectionGuide';

interface Data {
  user: User;
  nextLevelXp: number;
  badges: { id: string; ar: string; en: string; icon: string; earnedAt: number | null }[];
  certificates: { code: string; kind: string; title: Bi; score: number | null; stars: number; issuedAt: number }[];
  courses: { slug: string; title: Bi; levelsDone: number; levels: number; complete: boolean }[];
  games: { id: string; title?: Bi; bestScore: number; stars: number; completedAt: number }[];
  history: { amount: number; reason: string; created_at: number }[];
  trees: number;
}

function reasonText(r: string, L: (en: string, ar: string) => string) {
  const [k] = r.split(':');
  const m: Record<string, [string, string]> = {
    lesson: ['Lesson finished', 'درس خلص'], task: ['Challenge submitted', 'تحدي اتسلّم'], level: ['Level complete', 'مستوى خلص'],
    course: ['Course complete', 'مجال خلص'], game: ['Game result', 'نتيجة لعبة'], todo: ['Task done', 'مهمة خلصت'],
    goal: ['Goal reached', 'هدف اتحقق'], tree: ['Tree complete', 'شجرة كملت'], badge: ['Badge earned', 'شارة جديدة'],
  };
  return m[k] ? L(m[k][0], m[k][1]) : r;
}

export default function Achievements() {
  const { L, t, lang } = useApp();
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    api<Data>('/achievements').then(setD);
  }, []);
  if (!d) return <div className="page"><span className="spinner" /></div>;
  const u = d.user;
  const date = (ms: number) => new Date(ms).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB');

  return (
    <div className="page">
      <header className="page-head">
        <h1>{L('Achievements', 'الإنجازات')}</h1>
        {u.guest && <p className="note">{L('You are a guest: create an account to keep these achievements.', 'إنت ضيف: اعمل حساب عشان تحتفظ بالإنجازات دي.')} <Link to="/register">{L('Create account', 'إنشاء حساب')}</Link></p>}
        <ExplainButton section="achievements" />
      </header>

      <section className="card glass ach-top">
        <div className="lvl-badge"><small>{L('Level', 'المستوى')}</small><b>{u.level}</b></div>
        <div className="grow">
          <div className="row-between"><b>{u.xp} XP</b><small>{d.nextLevelXp} XP</small></div>
          <div className="bar"><span style={{ width: `${((u.xp % 500) / 500) * 100}%` }} /></div>
        </div>
        <div className="stat"><b>{u.stars}★</b><small>{L('Stars', 'نجوم')}</small></div>
        <div className="stat"><b>{d.certificates.length}</b><small>{L('Certificates', 'شهادات')}</small></div>
        <div className="stat"><b>{d.trees}</b><small>{L('Trees', 'شجر')}</small></div>
      </section>

      <section className="card glass">
        <h2>{L('Badges', 'الشارات')}</h2>
        <div className="badges">
          {d.badges.map((b) => (
            <div key={b.id} className={`badge ${b.earnedAt ? 'earned' : ''}`} title={b.earnedAt ? date(b.earnedAt) : L('Not earned yet', 'لسه')}>
              <span aria-hidden>{b.icon}</span>
              <small>{lang === 'ar' ? b.ar : b.en}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="card glass">
        <h2>{L('Certificates', 'الشهادات')}</h2>
        {d.certificates.length === 0 && <p className="muted">{L('Finish a course or a game to earn a certificate.', 'خلّص مجال أو لعبة عشان تاخد شهادة.')}</p>}
        <div className="certs">
          {d.certificates.map((c) => (
            <Link key={c.code} to={`/certificate/${c.code}`} className="cert-tile">
              <span aria-hidden>📜</span>
              <b>{t(c.title)}</b>
              <small>{date(c.issuedAt)} · {'★'.repeat(c.stars)}{c.score != null ? ` · ${c.score}/100` : ''}</small>
            </Link>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="card glass">
          <h2>{L('Courses', 'المجالات')}</h2>
          <ul className="plain">
            {d.courses.map((c) => (
              <li key={c.slug} className="row-between">
                <span>{c.complete ? '🏅 ' : ''}{t(c.title)}</span>
                <small>{c.levelsDone}/{c.levels}</small>
              </li>
            ))}
          </ul>
          <h2>{L('Games', 'الألعاب')}</h2>
          {d.games.length === 0 ? <p className="muted">{L('No games finished yet.', 'لسه مفيش ألعاب خلصت.')}</p> : (
            <ul className="plain">{d.games.map((g) => <li key={g.id} className="row-between"><span>{t(g.title)}</span><small>{g.bestScore}/100 {'★'.repeat(g.stars)}</small></li>)}</ul>
          )}
        </section>
        <section className="card glass">
          <h2>{L('History', 'السجل')}</h2>
          {d.history.length === 0 && <p className="muted">{L('Your XP history will show here.', 'سجل نقاطك هيظهر هنا.')}</p>}
          <ul className="plain history">
            {d.history.map((h, i) => (
              <li key={i} className="row-between">
                <span>{reasonText(h.reason, L)}</span>
                <small className={h.amount < 0 ? 'neg' : 'pos'}>{h.amount > 0 ? '+' : ''}{h.amount} XP · {date(h.created_at)}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

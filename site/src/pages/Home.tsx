import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api } from '../lib/api';
import { CHARACTERS } from '../lib/characters';
import { openCompanion } from '../components/Companion';
import { NAV } from '../components/Shell';
import Tree from '../components/Tree';
import { ExplainButton } from '../components/SectionGuide';
import type { PlanData } from './Plan';

export default function Home() {
  const { L, t, user, prefs } = useApp();
  const [plan, setPlan] = useState<PlanData | null>(null);
  const c = CHARACTERS[prefs.companion || 'omar'];

  useEffect(() => {
    api<PlanData>('/plan').then(setPlan).catch(() => {});
  }, []);

  const name = user && !user.guest ? user.name : '';
  const next = plan?.learning[0];

  return (
    <div className="page home">
      <section className="home-hero glass">
        <div>
          <span className="eyebrow">{L('Welcome', 'أهلًا بيك')}{name ? `، ${name}` : ''}</span>
          <h1>{L('What will you build today?', 'هتعمل إيه النهارده؟')}</h1>
          <p className="lead">{L(`${c.name.en} is with you. Ask anything, any time.`, `${c.name.ar} معاك. اسأل في أي وقت.`)}</p>
          <div className="row">
            <button className="btn gold" onClick={() => openCompanion({ greet: true })}>{L(`Talk to ${c.name.en}`, `كلّم ${c.name.ar}`)}</button>
            {user?.guest && <Link className="btn ghost" to="/register">{L('Save my progress', 'احفظ تقدّمي')}</Link>}
            <ExplainButton section="home" />
          </div>
        </div>
        <img className="home-char" src={c.img} alt={t(c.name)} />
      </section>

      <div className="home-grid">
        <section className="card glass stats">
          <h2>{L('Your progress', 'تقدّمك')}</h2>
          <div className="stat-row">
            <div><b>{user?.level ?? 1}</b><small>{L('Level', 'المستوى')}</small></div>
            <div><b>{user?.xp ?? 0}</b><small>XP</small></div>
            <div><b>{user?.stars ?? 0}★</b><small>{L('Stars', 'نجوم')}</small></div>
          </div>
          <div className="bar"><span style={{ width: `${((user?.xp ?? 0) % 500) / 5}%` }} /></div>
          <small className="muted">{500 - ((user?.xp ?? 0) % 500)} XP {L('to the next level', 'للمستوى الجاي')}</small>
        </section>

        <section className="card glass">
          <h2>{L('Continue', 'كمّل من مكانك')}</h2>
          {next ? (
            <>
              <p><b>{t(next.course.title)}</b> — {t(next.level.title)}</p>
              <div className="bar"><span style={{ width: `${(next.courseFinished / Math.max(1, next.courseTotal)) * 100}%` }} /></div>
              <Link className="btn gold sm" to={`/app/learn/${next.course.slug}`}>{L('Continue the lesson', 'كمّل الدرس')}</Link>
            </>
          ) : (
            <>
              <p className="muted">{L('You haven’t started a field yet.', 'لسه مابدأتش أي مجال.')}</p>
              <Link className="btn gold sm" to="/app/learn">{L('Choose a field', 'اختار مجال')}</Link>
            </>
          )}
        </section>

        <section className="card glass tree-card">
          <h2>{L('Your tree', 'شجرتك')}</h2>
          {plan && <Tree growth={plan.tree.growth} target={plan.tree.target} species={plan.tree.species} size={150} />}
          <div>
            <p>{plan ? `${plan.percent}% ${L('of your plan done', 'من خطتك خلصت')}` : '…'}</p>
            <Link className="btn ghost sm" to="/app/plan">{L('Study plan', 'الخطة الدراسية')}</Link>
          </div>
        </section>
      </div>

      <section className="quick">
        {NAV.filter((n) => n.key !== 'explore').slice(1, 7).map((n) => (
          <Link key={n.to} to={n.to} className="quick-tile glass">
            <span aria-hidden>{n.icon}</span>
            <b>{L(n.en, n.ar)}</b>
          </Link>
        ))}
      </section>
    </div>
  );
}

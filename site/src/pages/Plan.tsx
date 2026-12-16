import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError, type Bi } from '../lib/api';
import { sfx } from '../lib/sound';
import Tree from '../components/Tree';
import type { Todo } from './Todos';
import { ExplainButton } from '../components/SectionGuide';

interface TreeData { id: number; name: string; growth: number; target: number; species: number; startedAt: number; completedAt: number | null }
export interface PlanData {
  learning: { course: { slug: string; title: Bi }; level: { id: number; idx: number; title: Bi }; items: { kind: 'lesson' | 'task'; id: number; title: Bi; done: boolean }[]; courseFinished: number; courseTotal: number }[];
  goals: { id: number; title: string; targetDate: string | null; done: boolean }[];
  todos: Todo[];
  total: number;
  finished: number;
  percent: number;
  tree: TreeData;
  garden: TreeData[];
}

export default function Plan() {
  const { L, t, lang, refreshUser, toast } = useApp();
  const [plan, setPlan] = useState<PlanData | null>(null);
  const [goal, setGoal] = useState('');
  const [date, setDate] = useState('');
  const prevTree = useRef<number | null>(null);

  const apply = (p: PlanData) => {
    if (prevTree.current != null && p.tree.id !== prevTree.current) {
      sfx.success();
      toast(L('Your tree is complete and joined your garden! A new seed is planted.', 'شجرتك كملت وانضمت لجنينتك! واتزرعت بذرة جديدة.'), 'ok');
    }
    prevTree.current = p.tree.id;
    setPlan(p);
  };
  const reload = () => api<PlanData>('/plan').then(apply);
  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (fn: () => Promise<unknown>, grow = true) => {
    try {
      await fn();
      if (grow) sfx.grow();
      await reload();
      refreshUser();
    } catch (e) {
      sfx.error();
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  if (!plan) return <div className="page"><span className="spinner" /></div>;
  const fmt = (d: string) => new Date(d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' });

  return (
    <div className="page plan">
      <header className="page-head">
        <h1>{L('Study plan', 'الخطة الدراسية')}</h1>
        <p className="lead">{L('Everything you are working on. Each item you finish grows your tree.', 'كل اللي بتشتغل عليه. كل حاجة تخلصها بتكبّر شجرتك.')}</p>
        <ExplainButton section="plan" />
      </header>

      <div className="plan-top">
        <section className="card glass tree-stage">
          <Tree growth={plan.tree.growth} target={plan.tree.target} species={plan.tree.species} size={240} label={L('Growth tree', 'شجرة النمو')} />
          <div>
            <b>{plan.tree.growth}/{plan.tree.target}</b>
            <small>{L('until this tree is complete', 'لحد ما الشجرة تكمل')}</small>
          </div>
        </section>
        <section className="card glass">
          <h2>{L('Completion', 'نسبة الإنجاز')}</h2>
          <div className="ring" style={{ ['--p' as string]: plan.percent }}><span>{plan.percent}%</span></div>
          <p className="muted">{plan.finished} {L('done', 'خلص')} · {plan.total - plan.finished} {L('remaining', 'باقي')}</p>
        </section>
      </div>

      <section className="card glass">
        <h2>{L('Levels in progress', 'المستويات اللي شغال عليها')}</h2>
        {plan.learning.length === 0 && (
          <p className="muted">{L('Start a field to see its lessons and challenges here.', 'ابدأ أي مجال عشان دروسه وتحدياته تظهر هنا.')} <Link to="/app/learn">{L('Choose a field', 'اختار مجال')}</Link></p>
        )}
        {plan.learning.map((l) => (
          <div key={l.level.id} className="plan-block">
            <div className="row-between">
              <b>{t(l.course.title)} · {L('Level', 'المستوى')} {l.level.idx + 1}: {t(l.level.title)}</b>
              <Link className="btn ghost sm" to={`/app/learn/${l.course.slug}`}>{L('Open level', 'افتح المستوى')}</Link>
            </div>
            <ul className="checklist">
              {l.items.map((it) => (
                <li key={`${it.kind}${it.id}`} className={it.done ? 'done' : ''}>
                  {it.kind === 'lesson' && !it.done ? (
                    <button className="check-btn" onClick={() => act(() => api(`/lessons/${it.id}/complete`, { body: {} }))} aria-label={L('Mark as done', 'خلّصته')}>○</button>
                  ) : (
                    <span className="check-btn" aria-hidden>{it.done ? '✓' : '○'}</span>
                  )}
                  <span>{it.kind === 'task' ? '🎯 ' : '📘 '}{t(it.title)}</span>
                  {it.kind === 'task' && !it.done && <Link to={`/app/learn/${l.course.slug}`} className="small">{L('Submit it in the level', 'سلّمه من صفحة المستوى')}</Link>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="two-col">
        <section className="card glass">
          <h2>{L('Goals', 'الأهداف')}</h2>
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (goal.trim()) act(async () => { await api('/goals', { body: { title: goal, targetDate: date || null } }); setGoal(''); setDate(''); }, false); }}>
            <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={L('A new goal…', 'هدف جديد…')} maxLength={140} aria-label={L('Goal', 'الهدف')} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={L('Target date', 'التاريخ المستهدف')} />
            <button className="btn gold sm">{L('Add', 'ضيف')}</button>
          </form>
          <ul className="checklist">
            {plan.goals.map((g) => (
              <li key={g.id} className={g.done ? 'done' : ''}>
                <button className="check-btn" onClick={() => act(() => api(`/goals/${g.id}`, { method: 'PATCH', body: { done: !g.done } }), !g.done)} aria-label={g.done ? L('Mark not done', 'رجّعه') : L('Done', 'تم')}>{g.done ? '✓' : '○'}</button>
                <span>{g.title}</span>
                {g.targetDate && <small className="due">{fmt(g.targetDate)}</small>}
                <button className="del" onClick={() => act(() => api(`/goals/${g.id}`, { method: 'DELETE' }), false)} aria-label={L('Delete', 'حذف')}>🗑</button>
              </li>
            ))}
          </ul>
        </section>
        <section className="card glass">
          <div className="row-between"><h2>{L('Tasks in the plan', 'مهام الخطة')}</h2><Link to="/app/todo" className="small">{L('All to-dos', 'كل المهام')} →</Link></div>
          {plan.todos.length === 0 && <p className="muted">{L('Add a to-do and tick “Add to study plan”.', 'ضيف مهمة واختار "ضيفها للخطة".')}</p>}
          <ul className="checklist">
            {plan.todos.map((td) => (
              <li key={td.id} className={td.done ? 'done' : ''}>
                <button className="check-btn" onClick={() => act(() => api(`/todos/${td.id}`, { method: 'PATCH', body: { done: !td.done } }), !td.done)}>{td.done ? '✓' : '○'}</button>
                <span>{td.title}</span>
                {td.dueAt && <small className="due">{fmt(td.dueAt)}</small>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card glass">
        <h2>{L('Your garden', 'جنينتك')}</h2>
        {plan.garden.length === 0 ? (
          <p className="muted">{L('Completed trees are planted here.', 'الشجر اللي بيكمل بيتزرع هنا.')}</p>
        ) : (
          <div className="garden">
            {plan.garden.map((g) => (
              <div key={g.id} className="garden-tree">
                <Tree growth={g.target} target={g.target} species={g.species} size={110} />
                <small>{g.completedAt && new Date(g.completedAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</small>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

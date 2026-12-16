import { useEffect, useState } from 'react';
import { errorText, useApp } from '../lib/app';
import { api, ApiError } from '../lib/api';
import { sfx } from '../lib/sound';
import { ExplainButton } from '../components/SectionGuide';

export interface Todo { id: number; title: string; description: string; dueAt: string | null; inPlan: boolean; done: boolean; doneAt: number | null; createdAt: number }

type Draft = { title: string; description: string; dueAt: string; inPlan: boolean };
const empty: Draft = { title: '', description: '', dueAt: '', inPlan: true };

export default function Todos() {
  const { L, lang, refreshUser, toast } = useApp();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [view, setView] = useState<'open' | 'done' | 'all'>('open');
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [edit, setEdit] = useState<Draft>(empty);

  const load = () => api<{ todos: Todo[] }>('/todos').then((r) => setTodos(r.todos));
  useEffect(() => {
    load();
  }, []);

  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
      refreshUser();
    } catch (e) {
      sfx.error();
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  const shown = todos.filter((t) => (view === 'all' ? true : view === 'done' ? t.done : !t.done));
  const today = new Date().toISOString().slice(0, 10);
  const fmt = (d: string) => new Date(d).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', d.length > 10 ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });

  return (
    <div className="page">
      <header className="page-head">
        <h1>{L('To-Do', 'المهام')}</h1>
        <p className="lead">{L('Write it down, set a date, tick it off.', 'اكتبها، حدد ميعاد، وعلّم عليها لما تخلص.')}</p>
        <ExplainButton section="todo" />
      </header>

      <form className="card glass todo-form" onSubmit={(e) => { e.preventDefault(); if (draft.title.trim()) run(async () => { await api('/todos', { body: { ...draft, dueAt: draft.dueAt || null } }); setDraft(empty); sfx.pop(); }); }}>
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={L('What do you need to do?', 'محتاج تعمل إيه؟')} maxLength={140} aria-label={L('Task', 'المهمة')} required />
        <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder={L('Details (optional)', 'تفاصيل (اختياري)')} rows={2} maxLength={1000} />
        <div className="row">
          <label className="field-inline">{L('Due', 'الميعاد')} <input type="datetime-local" value={draft.dueAt} onChange={(e) => setDraft({ ...draft, dueAt: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={draft.inPlan} onChange={(e) => setDraft({ ...draft, inPlan: e.target.checked })} /> <span>{L('Add to study plan', 'ضيفها للخطة الدراسية')}</span></label>
          <button className="btn gold">{L('Add task', 'ضيف المهمة')}</button>
        </div>
      </form>

      <div className="tabs" role="tablist">
        {(['open', 'done', 'all'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
            {v === 'open' ? L('Remaining', 'المتبقي') : v === 'done' ? L('Done', 'المنجز') : L('All', 'الكل')}
            <span className="count">{todos.filter((t) => (v === 'all' ? true : v === 'done' ? t.done : !t.done)).length}</span>
          </button>
        ))}
      </div>

      <ul className="todo-list">
        {shown.length === 0 && <li className="muted empty">{view === 'done' ? L('Nothing finished yet.', 'لسه مفيش حاجة خلصت.') : L('No tasks here. Enjoy!', 'مفيش مهام هنا.')}</li>}
        {shown.map((td) =>
          editing === td.id ? (
            <li key={td.id} className="todo glass editing">
              <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} maxLength={140} aria-label={L('Task', 'المهمة')} />
              <textarea value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} rows={2} />
              <div className="row">
                <input type="datetime-local" value={edit.dueAt} onChange={(e) => setEdit({ ...edit, dueAt: e.target.value })} />
                <label className="check"><input type="checkbox" checked={edit.inPlan} onChange={(e) => setEdit({ ...edit, inPlan: e.target.checked })} /> <span>{L('In study plan', 'في الخطة')}</span></label>
                <button className="btn gold sm" onClick={() => run(async () => { await api(`/todos/${td.id}`, { method: 'PATCH', body: { ...edit, dueAt: edit.dueAt || null } }); setEditing(null); })}>{L('Save', 'حفظ')}</button>
                <button className="btn ghost sm" onClick={() => setEditing(null)}>{L('Cancel', 'إلغاء')}</button>
              </div>
            </li>
          ) : (
            <li key={td.id} className={`todo glass ${td.done ? 'done' : ''} ${!td.done && td.dueAt && td.dueAt.slice(0, 10) < today ? 'late' : ''}`}>
              <button className="check-btn" onClick={() => run(async () => { await api(`/todos/${td.id}`, { method: 'PATCH', body: { done: !td.done } }); if (!td.done) sfx.grow(); })} aria-label={td.done ? L('Mark not done', 'رجّعها') : L('Mark done', 'خلصت')}>{td.done ? '✓' : '○'}</button>
              <div className="todo-main">
                <b>{td.title}</b>
                {td.description && <p>{td.description}</p>}
                <small>
                  {td.dueAt && <>🗓 {fmt(td.dueAt)} </>}
                  {td.inPlan && <span className="tag">{L('Study plan', 'الخطة')}</span>}
                </small>
              </div>
              <button className="icon-btn" onClick={() => { setEditing(td.id); setEdit({ title: td.title, description: td.description, dueAt: td.dueAt || '', inPlan: td.inPlan }); }} aria-label={L('Edit', 'تعديل')}>✏️</button>
              <button className="icon-btn" onClick={() => { if (confirm(L('Delete this task?', 'تحذف المهمة دي؟'))) run(() => api(`/todos/${td.id}`, { method: 'DELETE' })); }} aria-label={L('Delete', 'حذف')}>🗑</button>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

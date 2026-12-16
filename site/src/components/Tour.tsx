import { useEffect, useLayoutEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/app';
import { CHARACTERS } from '../lib/characters';
import { sfx } from '../lib/sound';
import { openCompanion } from './Companion';

const STEPS = [
  { key: 'home', to: '/app', en: 'This is your home base: your progress, your plan for today and quick shortcuts.', ar: 'دي قاعدتك الرئيسية: تقدّمك، خطة النهارده، واختصارات سريعة.' },
  { key: 'games', to: '/app/games', en: 'Games teach you real thinking skills. Start with Case 001, a full detective investigation.', ar: 'الألعاب بتعلمك مهارات تفكير حقيقية. ابدأ بالقضية 001، تحقيق بوليسي كامل.' },
  { key: 'learn', to: '/app/learn', en: 'Six fields, each split into levels: watch the lesson, read its explanation, do the challenge — and the next level opens.', ar: 'ست مجالات، كل مجال متقسّم لمستويات: اتفرّج على الدرس، اقرا شرحه، نفّذ التحدي — والمستوى اللي بعده يفتح.' },
  { key: 'community', to: '/app/community', en: 'Meet other learners on our moderated Discord, ask for help and share your work.', ar: 'قابل متعلمين تانيين على ديسكورد مراقَب، اسأل واطلب مساعدة وشارك شغلك.' },
  { key: 'plan', to: '/app/plan', en: 'Your study plan. Every item you finish grows your tree — finished trees become a garden.', ar: 'خطتك الدراسية. كل حاجة تخلصها بتكبّر شجرتك — والشجر اللي يكمل بيعمل جنينة.' },
  { key: 'todo', to: '/app/todo', en: 'Your to-do list. Add tasks with due dates and link them to your plan.', ar: 'قائمة مهامك. ضيف مهام بمواعيد واربطها بخطتك.' },
  { key: 'achievements', to: '/app/achievements', en: 'Your XP, stars, badges and certificates live here.', ar: 'نقاطك ونجومك وشاراتك وشهاداتك كلها هنا.' },
  { key: 'settings', to: '/app/settings', en: 'Change your companion, language, sounds and account here.', ar: 'من هنا تغيّر رفيقك واللغة والأصوات وحسابك.' },
];

/** Guided tour of the sidebar sections. "Go in" opens a section, "Next" moves on, "×" ends it. */
export default function Tour({ onDone, openSidebar }: { onDone: () => void; openSidebar: () => void }) {
  const { L, prefs, setPrefs, t } = useApp();
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = STEPS[i];
  const c = CHARACTERS[prefs.companion || 'omar'];

  useEffect(() => {
    openSidebar();
  }, [openSidebar]);

  useLayoutEffect(() => {
    const find = () => setRect(document.querySelector(`[data-tour="${step.key}"]`)?.getBoundingClientRect() ?? null);
    const id = setTimeout(find, 380); // after the sidebar slides in
    window.addEventListener('resize', find);
    return () => {
      clearTimeout(id);
      window.removeEventListener('resize', find);
    };
  }, [step.key]);

  const finish = () => {
    setPrefs({ tourDone: true });
    onDone();
    nav('/app');
    // the companion's first question
    setTimeout(() => openCompanion({ greet: true }), 400);
  };
  const next = () => {
    sfx.click();
    if (i < STEPS.length - 1) setI(i + 1);
    else finish();
  };

  const top = rect ? Math.min(window.innerHeight - 230, Math.max(12, rect.top - 20)) : window.innerHeight / 2 - 100;
  const rtl = prefs.lang === 'ar';
  const left = rect ? rect.right + 18 : 300;

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label={L('Tour', 'جولة تعريفية')}>
      {rect && <div className="tour-spot" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />}
      <div className="tour-card glass" style={{ top, left: Math.min(left, window.innerWidth - 360) }} dir={rtl ? 'rtl' : 'ltr'}>
        <button className="x" onClick={finish} aria-label={L('Close tour', 'إغلاق الجولة')}>×</button>
        <div className="tour-who">
          <img src={c.img} alt="" />
          <b>{t(c.name)}</b>
          <small>{i + 1} / {STEPS.length}</small>
        </div>
        <p>{L(step.en, step.ar)}</p>
        <div className="tour-actions">
          <button className="btn ghost sm" onClick={() => { sfx.open(); nav(step.to); }}>{L('Go in', 'ادخل')}</button>
          <button className="btn gold sm" onClick={next}>{i < STEPS.length - 1 ? L('Next', 'التالي') : L('Done', 'تمام')}</button>
        </div>
      </div>
    </div>
  );
}

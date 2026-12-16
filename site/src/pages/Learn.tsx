import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api, type Bi } from '../lib/api';
import { ExplainButton } from '../components/SectionGuide';

export interface CourseSummary {
  id: number;
  slug: string;
  track: string;
  title: Bi;
  desc: Bi;
  map: string | null;
  sourceNote: string;
  levels: number;
  progress: { finished: number; total: number; levelsDone: number; complete: boolean } | null;
}

/** The six fields. Programming holds two courses (Python and JavaScript). */
const FIELDS = [
  { track: 'design', icon: '🎨', en: 'Graphic Design', ar: 'التصميم الجرافيكي' },
  { track: 'programming', icon: '💻', en: 'Programming', ar: 'البرمجة' },
  { track: 'marketing', icon: '📣', en: 'Digital Marketing', ar: 'التسويق الرقمي' },
  { track: 'gamedev', icon: '🕹️', en: 'Game Development', ar: 'تطوير الألعاب' },
  { track: 'business', icon: '🚀', en: 'Start Your Business', ar: 'ابدأ البيزنس بتاعك' },
  { track: 'ai', icon: '🤖', en: 'AI Tools', ar: 'أدوات الذكاء الاصطناعي' },
];

export default function Learn() {
  const { L, t } = useApp();
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  useEffect(() => {
    api<{ courses: CourseSummary[] }>('/courses').then((r) => setCourses(r.courses));
  }, []);

  return (
    <div className="page">
      <header className="page-head">
        <h1>{L('Learning Hub', 'مركز التعلم')}</h1>
        <p className="lead">{L('Pick a field. Each one is split into levels: a YouTube lesson with a written explanation, then a challenge that opens the next level.', 'اختار مجال. كل مجال متقسّم لمستويات: درس فيديو من يوتيوب معاه شرح مكتوب، وبعده تحدي بيفتح المستوى اللي بعده.')}</p>
        <ExplainButton section="learn" />
      </header>
      <div className="fields">
        {FIELDS.map((f) => {
          const list = courses?.filter((c) => c.track === f.track) ?? [];
          const cover = list[0]?.map;
          return (
            <article key={f.track} className="field glass">
              <div className="field-cover" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>
                <span className="field-icon" aria-hidden>{f.icon}</span>
              </div>
              <div className="field-body">
                <h2>{L(f.en, f.ar)}</h2>
                {list.map((c) => {
                  const p = c.progress;
                  const pct = p && p.total ? Math.round((p.levelsDone / c.levels) * 100) : 0;
                  return (
                    <Link key={c.slug} to={`/app/learn/${c.slug}`} className="course-link">
                      <span>
                        <b>{t(c.title)}</b>
                        <small>{t(c.desc)}</small>
                      </span>
                      <span className="course-link-meta">
                        {p?.complete ? '🏅' : `${p?.levelsDone ?? 0}/${c.levels}`}
                        <span className="bar mini"><span style={{ width: `${pct}%` }} /></span>
                      </span>
                    </Link>
                  );
                })}
                {courses && !list.length && <p className="muted">{L('Coming soon.', 'قريبًا.')}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

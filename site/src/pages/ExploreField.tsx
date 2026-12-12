import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../lib/app';
import { asset } from '../lib/asset';
import { sfx } from '../lib/sound';
import { courseUrl, fieldById, type FieldCourse } from '../data/fields';

/** "4 h 27 min" / "4 ساعات و27 دقيقة", rounded to the minute. */
function duration(seconds: number, L: (en: string, ar: string) => string) {
  const total = Math.round(seconds / 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return L(`${m} min`, `${m} دقيقة`);
  const hoursAr = h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? `${h} ساعات` : `${h} ساعة`;
  return m ? L(`${h} h ${m} min`, `${hoursAr} و${m} دقيقة`) : L(`${h} h`, hoursAr);
}

/** The course: a YouTube player for a video (loaded only when asked), or a link to a YouTube search. */
function Course({ course, playing, onPlay }: { course: FieldCourse; playing: boolean; onPlay: () => void }) {
  const { L, t } = useApp();
  const open = (
    <a className="btn ghost" href={courseUrl(course)} target="_blank" rel="noopener noreferrer" onClick={() => sfx.click()}>
      {course.kind === 'video' ? L('Open on YouTube', 'افتح على يوتيوب') : L('Search on YouTube', 'ابحث على يوتيوب')} <span aria-hidden>↗</span>
    </a>
  );

  if (course.kind === 'search') {
    return (
      <div className="xp-search">
        <span className="xp-search-icon" aria-hidden>🔎</span>
        <div>
          <p>{t(course.about)}</p>
          <p className="small muted">
            {L('YouTube search:', 'البحث على يوتيوب:')} <bdi dir="ltr">“{course.query}”</bdi>
          </p>
          {open}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="xp-player">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${course.videoId}?autoplay=1&rel=0`}
            title={course.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button className="xp-poster" onClick={onPlay} aria-label={L(`Play: ${course.title}`, `شغّل: ${course.title}`)}>
            <img src={`https://i.ytimg.com/vi/${course.videoId}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="xp-play" aria-hidden>▶</span>
          </button>
        )}
      </div>
      <div className="xp-course-info">
        <h3 dir="ltr">{course.title}</h3>
        <ul className="xp-facts">
          <li><span>{L('Channel', 'القناة')}</span><b dir="ltr">{course.channel}</b></li>
          {course.seconds && <li><span>{L('Length', 'المدة')}</span><b>{duration(course.seconds, L)}</b></li>}
          {course.level && <li><span>{L('Level', 'المستوى')}</span><b>{t(course.level)}</b></li>}
        </ul>
        <p>{t(course.about)}</p>
        {open}
      </div>
    </>
  );
}

export default function ExploreField() {
  const { id } = useParams();
  const { L, t, lang } = useApp();
  const field = fieldById(id);
  const [playing, setPlaying] = useState(false);
  const courseRef = useRef<HTMLElement>(null);

  if (!field) {
    return (
      <div className="page">
        <p>{L('This field was not found.', 'المجال ده مش موجود.')}</p>
        <Link to="/app/explore">{L('← All fields', '→ كل المجالات')}</Link>
      </div>
    );
  }

  const c = field.course;
  // Start learning: play the video here, or open the YouTube search in a new tab.
  const start = () => {
    sfx.click();
    if (c.kind === 'video') {
      setPlaying(true);
      courseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.open(courseUrl(c), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="page explore">
      <Link to="/app/explore" className="back">{lang === 'ar' ? '→' : '←'} {L('All fields', 'كل المجالات')}</Link>

      <section className="xp-hero glass">
        <div className="xp-hero-art" style={{ backgroundImage: `url(${asset(field.image)})` }}>
          <span className="xp-icon big" aria-hidden>{field.icon}</span>
        </div>
        <div className="xp-hero-text">
          <span className="eyebrow xp-eyebrow">{L('Explore Fields', 'استكشف المجالات')}</span>
          <h1>{t(field.name)}</h1>
          <p className="lead">{t(field.about)}</p>
          <div className="row">
            <button className="btn xp-start lg" onClick={start}>
              {L('Start Learning', 'ابدأ التعلم')} <span aria-hidden>{c.kind === 'video' ? '▶' : '↗'}</span>
            </button>
            {field.courseSlug && (
              <Link className="btn ghost" to={`/app/learn/${field.courseSlug}`}>{L('Practice in MAWTEN', 'اتمرّن في موطن')}</Link>
            )}
          </div>
        </div>
      </section>

      <div className="xp-sections">
        <section className="xp-box glass">
          <h2><span aria-hidden>💼</span> {L('Where is it used at work?', 'بيتستخدم في إيه في سوق العمل؟')}</h2>
          <ul className="xp-list">{field.jobs[lang].map((j) => <li key={j}>{j}</li>)}</ul>
        </section>
        <section className="xp-box glass">
          <h2><span aria-hidden>🌱</span> {L('Skills you will gain', 'المهارات اللي هتكسبها')}</h2>
          <ul className="xp-list">{field.skills[lang].map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
        <section className="xp-box glass">
          <h2><span aria-hidden>🧰</span> {L('Tools and software', 'الأدوات والبرامج')}</h2>
          <ul className="xp-chips">{field.tools.map((tool) => <li key={tool} dir="ltr">{tool}</li>)}</ul>
        </section>
      </div>

      <section className="xp-course glass" ref={courseRef}>
        <h2><span aria-hidden>🎓</span> {L('The course', 'الكورس')}</h2>
        <Course course={c} playing={playing} onPlay={() => { sfx.click(); setPlaying(true); }} />
      </section>
    </div>
  );
}

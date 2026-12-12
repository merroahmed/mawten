import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/app';
import { asset } from '../lib/asset';
import { sfx } from '../lib/sound';
import { FIELDS } from '../data/fields';

/** Explore Fields: one card per field; each opens the field's page with its course. */
export default function Explore() {
  const { L, t, lang } = useApp();
  return (
    <div className="page explore">
      <header className="page-head">
        <span className="eyebrow xp-eyebrow">{L('Explore Fields', 'استكشف المجالات')}</span>
        <h1>{L('Which field will you discover today?', 'هتكتشف أنهي مجال النهارده؟')}</h1>
        <p className="lead">
          {L(
            'Get to know each field: what it is, where it is used at work, the skills you will gain, and a free course on YouTube to start right away.',
            'اتعرّف على كل مجال: هو إيه، وبيتستخدم فين في الشغل، وهتكسب منه مهارات إيه، وكورس مجاني على يوتيوب تبدأ بيه على طول.',
          )}
        </p>
      </header>

      <div className="xp-grid">
        {FIELDS.map((f, i) => (
          <Link
            key={f.id}
            to={`/app/explore/${f.id}`}
            className="xp-card glass"
            style={{ '--i': i } as CSSProperties}
            onClick={() => sfx.click()}
          >
            <div className="xp-cover" style={{ backgroundImage: `url(${asset(f.image)})` }}>
              <span className="xp-icon" aria-hidden>{f.icon}</span>
              <span className="xp-badge">{f.course.kind === 'video' ? L('▶ Video course', '▶ كورس فيديو') : L('YouTube course', 'كورس على يوتيوب')}</span>
            </div>
            <div className="xp-body">
              <h2>{t(f.name)}</h2>
              <p>{t(f.summary)}</p>
              <ul className="xp-chips" aria-label={L('Skills', 'المهارات')}>
                {f.skills[lang].slice(0, 2).map((s) => <li key={s}>{s}</li>)}
              </ul>
              <span className="xp-more">{L('Explore the field', 'استكشف المجال')} <span aria-hidden>{lang === 'ar' ? '←' : '→'}</span></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

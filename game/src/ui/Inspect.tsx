import { useState } from 'react';
import type { Pic, T } from '../engine/types';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';
import { PicView } from './Pic';

/** A picture to search: numbered marks reveal what each detail is. */
export default function Inspect({ pic, caption, spots }: { pic: Pic; caption: T; spots: { x: number; y: number; label: T; text: T }[] }) {
  const { L, t } = useStore();
  const [on, setOn] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const pick = (i: number) => {
    sfx.click();
    setOn(on === i ? null : i);
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };
  return (
    <figure className="inspect">
      <div className="inspect-pic">
        <PicView pic={pic} />
        {spots.map((s, i) => (
          <button
            key={i}
            className={`inspect-spot ${on === i ? 'on' : ''} ${seen.includes(i) ? 'seen' : ''}`}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            onClick={() => pick(i)}
            aria-label={t(s.label)}
            aria-pressed={on === i}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <figcaption>
        {t(caption)} · {L(`${seen.length} of ${spots.length} details examined`, `فحصت ${seen.length} من ${spots.length} تفاصيل`)}
      </figcaption>
      {on !== null && (
        <p className="inspect-note" role="status">
          <b>{on + 1} · {t(spots[on].label)}:</b> {t(spots[on].text)}
        </p>
      )}
      {seen.length > 0 && (
        <ol className="inspect-list">
          {spots.map((s, i) => (seen.includes(i) ? <li key={i} value={i + 1}><b>{t(s.label)}:</b> {t(s.text)}</li> : null))}
        </ol>
      )}
    </figure>
  );
}

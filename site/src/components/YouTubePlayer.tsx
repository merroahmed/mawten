import { useEffect, useState } from 'react';
import { useApp } from '../lib/app';

/** The YouTube id in a watch / share / embed link, or ''. */
export function youtubeId(url: string | null | undefined) {
  if (!url) return '';
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1);
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v') || u.pathname.split('/').pop() || '';
  } catch {
    /* not a URL */
  }
  return '';
}

/**
 * A YouTube video inside the page. It shows the video's own thumbnail first and loads the player only when tapped,
 * so a page with a video stays light (and YouTube sets no cookies before the learner chooses to play).
 */
export default function YouTubePlayer({ id, title, start, end }: { id: string; title: string; start?: number | null; end?: number | null }) {
  const { L } = useApp();
  const [on, setOn] = useState(false);
  useEffect(() => setOn(false), [id]);
  const p = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1', playsinline: '1' });
  if (start) p.set('start', String(start));
  if (end) p.set('end', String(end));
  return (
    <div className="yt">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?${p}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button className="yt-poster" onClick={() => setOn(true)} aria-label={`${L('Play the video', 'شغّل الفيديو')}: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="yt-play" aria-hidden>▶</span>
          <span className="yt-label">{L('Play the lesson', 'شغّل الدرس')}</span>
        </button>
      )}
    </div>
  );
}

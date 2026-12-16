import { useEffect, useState } from 'react';
import { useApp } from '../lib/app';
import { api, type Bi, type User } from '../lib/api';
import { sfx } from '../lib/sound';
import { asset } from '../lib/asset';
import { ExplainButton } from '../components/SectionGuide';

/** The picture on each game icon, by game id. */
const GAME_ART: Record<string, string> = { default: asset('media/games/detective.webp') };

interface Game {
  id: string;
  title: Bi;
  desc: Bi;
  skills: { ar: string[]; en: string[] };
  path: string;
  result: { bestScore: number; stars: number; attempts: number } | null;
}

export default function Games() {
  const { L, t, lang, prefs, setUser, toast } = useApp();
  const [games, setGames] = useState<Game[]>([]);
  const [playing, setPlaying] = useState<Game | null>(null);

  const load = () => api<{ games: Game[] }>('/games').then((r) => setGames(r.games));
  useEffect(() => {
    load();
  }, []);

  // The game posts its result when the final report is filed.
  useEffect(() => {
    if (!playing) return;
    const on = async (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== 'mawten:game-result' || e.data.gameId !== playing.id) return;
      try {
        const r = await api<{ certificate: { code: string } | null; user: User }>(`/games/${playing.id}/result`, { body: { score: e.data.score, stars: e.data.stars } });
        setUser(r.user);
        sfx.success();
        toast(r.certificate ? L('Result saved — certificate added to Achievements!', 'اتحفظت النتيجة — والشهادة اتضافت للإنجازات!') : L('Result saved.', 'اتحفظت النتيجة.'), 'ok');
        load();
      } catch {
        toast(L('Could not save the result.', 'معرفناش نحفظ النتيجة.'), 'warn');
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [playing, L, setUser, toast]);

  if (playing) {
    const src = `${playing.path}?embed=1&lang=${lang}&companion=${prefs.companion || 'omar'}`;
    return (
      <div className="game-frame">
        <div className="game-bar glass">
          <button className="btn ghost sm" onClick={() => setPlaying(null)}>← {L('Back to games', 'رجوع للألعاب')}</button>
          <b>{t(playing.title)}</b>
          <a className="btn link" href={src} target="_blank" rel="noopener">{L('Open full screen', 'افتح في شاشة كاملة')} ↗</a>
        </div>
        <iframe src={src} title={t(playing.title)} allow="autoplay; fullscreen" />
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>{L('Games', 'الألعاب')}</h1>
        <p className="lead">{L('Games that train how you think. More are on the way.', 'ألعاب بتدرّب طريقة تفكيرك. وفيه ألعاب تانية جاية.')}</p>
        <ExplainButton section="games" />
      </header>
      {/* Only the game icons: tap one to play. */}
      <div className="game-icons">
        {games.map((g) => (
          <button key={g.id} className="game-icon" onClick={() => { sfx.open(); setPlaying(g); }} aria-label={L("Play ", "العب ")+t(g.title)}>
            <span className="game-icon-art"><img src={GAME_ART[g.id] || GAME_ART.default} alt="" loading="lazy" /></span>
            <span className="game-icon-name">{t(g.title)}</span>
            {g.result && <span className="game-icon-stars" aria-label={L("Stars", "نجوم")}>{"★".repeat(g.result.stars)}{"☆".repeat(3 - g.result.stars)}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

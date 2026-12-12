import { useEffect, useRef, type ReactNode } from 'react';
import { useStore } from '../engine/store';
import { sfx } from '../engine/sound';

type IconName =
  | 'play' | 'pause' | 'replay' | 'skip' | 'sound' | 'mute' | 'close' | 'plus' | 'minus' | 'fit' | 'back'
  | 'prev' | 'next' | 'lock' | 'check' | 'file' | 'board' | 'cards' | 'suspects' | 'link' | 'note' | 'trash'
  | 'card' | 'phone' | 'folder' | 'clock' | 'print' | 'glass' | 'eye' | 'star' | 'pin' | 'restart' | 'search';

const P: Record<IconName, ReactNode> = {
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none" /></>,
  replay: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
  restart: <><path d="M4 4v6h6" /><path d="M20 12A8 8 0 0 0 6 6.3L4 10" /><path d="M20 20v-6h-6" /><path d="M4 12a8 8 0 0 0 14 5.7l2-3.7" /></>,
  skip: <><path d="M5 5l9 7-9 7z" fill="currentColor" stroke="none" /><path d="M18 5v14" /></>,
  sound: <><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /></>,
  mute: <><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none" /><path d="M17 9l5 6M22 9l-5 6" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  back: <path d="M15 5l-7 7 7 7" />,
  prev: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  board: <><rect x="3" y="4" width="18" height="15" rx="1" /><circle cx="8" cy="9" r="1.2" fill="currentColor" /><circle cx="16" cy="14" r="1.2" fill="currentColor" /><path d="M8 9l8 5" /></>,
  cards: <><rect x="3" y="6" width="14" height="10" rx="1.5" /><path d="M7 19h12a2 2 0 0 0 2-2V9" /></>,
  suspects: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.6c2.6.2 4.4 2 4.9 5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  note: <><path d="M5 4h14v11l-5 5H5z" /><path d="M14 20v-5h5" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  folder: <path d="M3 6h6l2 2h10v11H3z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  print: <><path d="M8 20c-2-3-2-9 1-12a5 5 0 0 1 8 2" /><path d="M11 21c-1-3-1-8 2-10" /><path d="M14 21c0-3 0-6 2-8M17 19c.5-2 .7-3.6.5-5" /></>,
  glass: <><path d="M8 3h8l-1 7a3 3 0 0 1-6 0z" /><path d="M12 13v7M9 21h6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  star: <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" fill="currentColor" stroke="none" />,
  pin: <><path d="M12 22v-6" /><path d="M7 4h10l-2 6 3 3H6l3-3z" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className={`icon${name === "prev" || name === "next" || name === "back" || name === "skip" ? " dir" : ""}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[name]}
    </svg>
  );
}
export type { IconName };

export function LangSwitch() {
  const { lang, setLang } = useStore();
  return (
    <div className="lang-switch" role="group" aria-label="Language / اللغة">
      <button className={lang === 'ar' ? 'on' : ''} onClick={() => { sfx.click(); setLang('ar'); }} lang="ar">عربي</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => { sfx.click(); setLang('en'); }} lang="en">EN</button>
    </div>
  );
}

export function SoundButton() {
  const { data, setMute, L } = useStore();
  return (
    <button className="icon-btn" onClick={() => setMute(!data.muted)} aria-label={data.muted ? L('Sound on', 'تشغيل الصوت') : L('Mute', 'كتم الصوت')} title={data.muted ? L('Sound on', 'تشغيل الصوت') : L('Mute', 'كتم الصوت')}>
      <Icon name={data.muted ? 'mute' : 'sound'} />
    </button>
  );
}

/** Full-screen dialog. Esc and the backdrop close it; focus moves into it. */
export function Modal({ onClose, children, className = '', label }: { onClose: () => void; children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    document.body.classList.add('modal-open');
    return () => {
      window.removeEventListener('keydown', key);
      document.body.classList.remove('modal-open');
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}>
        {children}
      </div>
    </div>
  );
}

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  return (
    <span className="stars" aria-label={`${n}/${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? 'on' : ''}><Icon name="star" size={18} /></span>
      ))}
    </span>
  );
}

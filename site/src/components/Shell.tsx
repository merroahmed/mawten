import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../lib/app';
import { api } from '../lib/api';
import { CHARACTERS } from '../lib/characters';
import { sfx } from '../lib/sound';
import Logo from './Logo';
import LangSwitch from './LangSwitch';
import Companion from './Companion';
import Tour from './Tour';

export const NAV = [
  { to: '/app', end: true, icon: '🏠', en: 'Home', ar: 'الرئيسية', key: 'home' },
  { to: '/app/games', icon: '🎮', en: 'Games', ar: 'الألعاب', key: 'games' },
  { to: '/app/learn', icon: '📚', en: 'Learning', ar: 'التعلم', key: 'learn' },
  { to: '/app/explore', icon: '🧭', en: 'Explore Fields', ar: 'استكشف المجالات', key: 'explore' },
  { to: '/app/community', icon: '💬', en: 'Community', ar: 'المجتمع', key: 'community' },
  { to: '/app/plan', icon: '🌳', en: 'Study plan', ar: 'الخطة الدراسية', key: 'plan' },
  { to: '/app/todo', icon: '✅', en: 'To-Do', ar: 'المهام', key: 'todo' },
  { to: '/app/achievements', icon: '🏆', en: 'Achievements', ar: 'الإنجازات', key: 'achievements' },
  { to: '/app/settings', icon: '⚙️', en: 'Settings', ar: 'الإعدادات', key: 'settings' },
];

/** The sections in the phone/tablet bottom bar; the rest are under "More". */
const BOTTOM = ['home', 'games', 'learn', 'plan'];

export default function Shell() {
  const { L, prefs, user, setUser, refreshUser } = useApp();
  const [open, setOpen] = useState(() => localStorage.getItem('mawten.sidebar') !== 'closed' && window.innerWidth > 900);
  const [params, setParams] = useSearchParams();
  const loc = useLocation();
  const nav = useNavigate();
  const c = CHARACTERS[prefs.companion || 'omar'];
  const touring = params.get('tour') === '1';

  useEffect(() => {
    localStorage.setItem('mawten.sidebar', open ? 'open' : 'closed');
  }, [open]);
  // close the drawer after navigating on small screens
  useEffect(() => {
    if (window.innerWidth <= 900) setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  // Esc closes the drawer on small screens
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && window.innerWidth <= 900) setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  const more = !BOTTOM.some((k) => NAV.find((n) => n.key === k && (n.end ? loc.pathname === n.to : loc.pathname.startsWith(n.to))));

  const logout = async () => {
    await api('/auth/logout', { body: {} }).catch(() => {});
    setUser(null);
    await refreshUser();
    nav('/login');
  };

  return (
    <div className={`shell ${open ? 'side-open' : ''}`}>
      <div className="shell-bg" style={{ backgroundImage: `url(${c.bg})` }} key={c.bg} />
      <div className="shell-shade" />

      <aside className="sidebar glass" aria-label={L('Main menu', 'القائمة الرئيسية')} dir={prefs.lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="side-head"><Logo to="/app" /></div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} data-tour={n.key} onClick={() => sfx.click()}>
              <span className="nav-icon" aria-hidden>{n.icon}</span>
              <span>{L(n.en, n.ar)}</span>
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/app/admin"><span className="nav-icon" aria-hidden>🛡️</span><span>{L('Admin', 'الإدارة')}</span></NavLink>
          )}
        </nav>
        <div className="side-foot">
          <div className="side-user">
            {user?.avatar ? <img src={user.avatar} alt="" /> : <span className="side-avatar">{(user?.name || '؟').slice(0, 1)}</span>}
            <div>
              <b>{user && !user.guest ? user.name : L('Guest', 'ضيف')}</b>
              <small>{user && !user.guest ? `${L('Level', 'المستوى')} ${user.level} · ${user.xp} XP` : L('Progress is not saved', 'التقدم مش بيتحفظ')}</small>
            </div>
          </div>
          {user && !user.guest ? (
            <button className="btn ghost sm" onClick={logout}>{L('Log out', 'خروج')}</button>
          ) : (
            <button className="btn gold sm" onClick={() => nav('/register')}>{L('Save my progress', 'احفظ تقدّمي')}</button>
          )}
        </div>
      </aside>

      <button
        className="side-toggle glass"
        onClick={() => { sfx.click(); setOpen((o) => !o); }}
        aria-label={open ? L('Hide menu', 'إخفاء القائمة') : L('Show menu', 'إظهار القائمة')}
        aria-expanded={open}
      >
        <span aria-hidden>{open ? '‹' : '›'}</span>
      </button>

      <div className="topbar">
        <LangSwitch />
      </div>

      {/* phones & tablets: a top bar, a bottom tab bar, and the full menu as a drawer */}
      <header className="mobile-bar glass">
        <button className="mobile-menu" onClick={() => { sfx.click(); setOpen((o) => !o); }} aria-label={open ? L('Hide menu', 'إخفاء القائمة') : L('Show menu', 'إظهار القائمة')} aria-expanded={open}>
          <span aria-hidden className={`burger ${open ? 'x' : ''}`}><i /><i /><i /></span>
        </button>
        <Logo to="/app" />
        <LangSwitch />
      </header>
      {open && <button className="side-backdrop" onClick={() => setOpen(false)} aria-label={L('Close menu', 'اقفل القائمة')} tabIndex={-1} />}
      <nav className="bottom-nav glass" aria-label={L('Quick navigation', 'تنقّل سريع')}>
        {BOTTOM.map((k) => {
          const n = NAV.find((x) => x.key === k)!;
          return (
            <NavLink key={n.to} to={n.to} end={n.end} onClick={() => sfx.click()}>
              <span aria-hidden>{n.icon}</span>
              <small>{L(n.en, n.ar)}</small>
            </NavLink>
          );
        })}
        <button className={more ? 'active' : ''} onClick={() => { sfx.click(); setOpen((o) => !o); }} aria-expanded={open}>
          <span aria-hidden>☰</span>
          <small>{L('More', 'المزيد')}</small>
        </button>
      </nav>

      <main className="main" id="main">
        <Outlet />
      </main>

      <Companion />
      {touring && (
        <Tour
          onDone={() => {
            const p = new URLSearchParams(params);
            p.delete('tour');
            setParams(p, { replace: true });
          }}
          openSidebar={() => setOpen(true)}
        />
      )}
    </div>
  );
}

import { useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError, type User } from '../lib/api';
import { CHARACTERS, CHARACTER_ORDER } from '../lib/characters';
import { sfx } from '../lib/sound';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card glass settings-sec"><h2>{title}</h2>{children}</section>;
}

export default function Settings() {
  const { L, t, prefs, setPrefs, user, setUser, refreshUser, toast } = useApp();
  const nav = useNavigate();
  const account = user && !user.guest;
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState('');
  const [emailPw, setEmailPw] = useState('');
  const [pw, setPw] = useState({ current: '', next: '' });
  const [delPw, setDelPw] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const run = async (fn: () => Promise<void>, ok?: string) => {
    try {
      await fn();
      if (ok) toast(ok, 'ok');
    } catch (e) {
      sfx.error();
      toast(errorText(e instanceof ApiError ? e.code : 'network', L), 'warn');
    }
  };

  const uploadAvatar = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2 * 1024 * 1024 || !/^image\/(png|jpeg|webp)$/.test(f.type)) return toast(errorText('bad_image', L), 'warn');
    run(async () => {
      const r = await api<{ user: User }>('/me/avatar', { raw: f });
      setUser(r.user);
    }, L('Picture updated.', 'الصورة اتغيرت.'));
  };

  const logout = async () => {
    await api('/auth/logout', { body: {} }).catch(() => {});
    setUser(null);
    await refreshUser();
    nav('/login');
  };

  return (
    <div className="page settings">
      <header className="page-head"><h1>{L('Settings', 'الإعدادات')}</h1></header>

      <Section title={L('Your companion', 'رفيقك')}>
        <div className="companion-pick">
          {CHARACTER_ORDER.map((id) => {
            const c = CHARACTERS[id];
            return (
              <button key={id} className={`pick ${prefs.companion === id ? 'on' : ''}`} style={{ ['--accent' as string]: c.accent }} onClick={() => { sfx.pop(); setPrefs({ companion: id }); }} aria-pressed={prefs.companion === id}>
                <img src={c.img} alt="" />
                <b>{t(c.name)}</b>
                <small>{t(c.role)}</small>
              </button>
            );
          })}
        </div>
        <p className="muted small">{L('The site background changes with your companion.', 'خلفية الموقع بتتغير مع رفيقك.')}</p>
      </Section>

      <Section title={L('Preferences', 'التفضيلات')}>
        <div className="toggles">
          <label className="toggle-row">
            <span>{L('Language', 'اللغة')}</span>
            <select value={prefs.lang} onChange={(e) => setPrefs({ lang: e.target.value as 'ar' | 'en' })}>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="toggle-row"><span>{L('Sound effects', 'المؤثرات الصوتية')}</span><input type="checkbox" className="switch" checked={prefs.sound} onChange={(e) => setPrefs({ sound: e.target.checked })} /></label>
          <label className="toggle-row"><span>{L('Animations and motion', 'الحركة والأنيميشن')}</span><input type="checkbox" className="switch" checked={prefs.motion} onChange={(e) => setPrefs({ motion: e.target.checked })} /></label>
          {account && (
            <label className="toggle-row">
              <span>{L('Email notifications', 'إشعارات البريد')}</span>
              <input type="checkbox" className="switch" checked={user.notifyEmail} onChange={(e) => run(async () => { const r = await api<{ user: User }>('/me', { method: 'PATCH', body: { notifyEmail: e.target.checked } }); setUser(r.user); })} />
            </label>
          )}
          <button className="btn ghost sm" onClick={() => { setPrefs({ tourDone: false }); nav('/app?tour=1'); }}>{L('Replay the tour', 'شغّل الجولة تاني')}</button>
        </div>
      </Section>

      {!account ? (
        <Section title={L('Account', 'الحساب')}>
          <p>{L('You are using MAWTEN as a guest. Your progress is temporary.', 'إنت بتستخدم موطن كضيف. تقدّمك مؤقت.')}</p>
          <div className="row"><Link className="btn gold" to="/register">{L('Create an account', 'اعمل حساب')}</Link><Link className="btn ghost" to="/login">{L('Log in', 'دخول')}</Link></div>
        </Section>
      ) : (
        <>
          <Section title={L('Profile', 'الملف الشخصي')}>
            <div className="profile-row">
              <button className="avatar-edit" onClick={() => fileRef.current?.click()} aria-label={L('Change picture', 'غيّر الصورة')}>
                {user.avatar ? <img src={user.avatar} alt="" /> : <span>{user.name.slice(0, 1)}</span>}
                <em>✎</em>
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadAvatar(e.target.files?.[0])} />
              <form className="inline-form grow" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await api<{ user: User }>('/me', { method: 'PATCH', body: { name } }); setUser(r.user); }, L('Saved.', 'اتحفظ.')); }}>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label={L('Name', 'الاسم')} />
                <button className="btn gold sm">{L('Save', 'حفظ')}</button>
              </form>
            </div>
            <p className="muted small" dir="ltr">{user.email}</p>
          </Section>

          <div className="two-col">
            {user.hasPassword ? <Section title={L('Change email', 'تغيير البريد')}>
              <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await api<{ user: User }>('/me/email', { body: { email, password: emailPw } }); setUser(r.user); setEmail(''); setEmailPw(''); }, L('Email updated.', 'البريد اتغير.')); }}>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L('New email', 'البريد الجديد')} dir="ltr" />
                <input type="password" required value={emailPw} onChange={(e) => setEmailPw(e.target.value)} placeholder={L('Current password', 'كلمة المرور الحالية')} dir="ltr" autoComplete="current-password" />
                <button className="btn ghost sm">{L('Update email', 'غيّر البريد')}</button>
              </form>
            </Section> : <Section title={L('Google account', 'حساب Google')}><p className="small">{L('You sign in with Google. Set a password if you also want to log in with email.', 'إنت بتدخل بحساب Google. حط كلمة مرور لو عايز تدخل كمان بالبريد.')}</p></Section>}
            <Section title={L('Change password', 'تغيير كلمة المرور')}>
              <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/me/password', { body: pw }); setPw({ current: '', next: '' }); }, L('Password changed.', 'كلمة المرور اتغيرت.')); }}>
                {user.hasPassword && <input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} placeholder={L('Current password', 'كلمة المرور الحالية')} dir="ltr" autoComplete="current-password" />}
                <input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder={L('New password (8+)', 'كلمة المرور الجديدة (8+)')} dir="ltr" autoComplete="new-password" />
                <button className="btn ghost sm">{L('Change password', 'غيّر كلمة المرور')}</button>
              </form>
            </Section>
          </div>

          <Section title={L('Session', 'الجلسة')}>
            <div className="row">
              <button className="btn ghost" onClick={logout}>{L('Log out', 'تسجيل الخروج')}</button>
            </div>
            <details className="danger">
              <summary>{L('Delete my account', 'حذف حسابي')}</summary>
              <p className="small">{L('This permanently deletes your account, progress, certificates and conversations. It cannot be undone.', 'ده هيمسح حسابك وتقدّمك وشهاداتك ومحادثاتك نهائيًا، ومينفعش يرجع.')}</p>
              <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (confirm(L('Delete your account permanently?', 'تحذف حسابك نهائيًا؟'))) run(async () => { await api('/me', { method: 'DELETE', body: { password: delPw } }); setUser(null); await refreshUser(); nav('/'); }); }}>
                {user.hasPassword && <input type="password" required value={delPw} onChange={(e) => setDelPw(e.target.value)} placeholder={L('Password', 'كلمة المرور')} dir="ltr" />}
                <button className="btn danger sm">{L('Delete', 'حذف')}</button>
              </form>
            </details>
          </Section>
        </>
      )}
    </div>
  );
}

import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { errorText, useApp } from '../lib/app';
import { api, ApiError, type User } from '../lib/api';
import Logo from '../components/Logo';
import LangSwitch from '../components/LangSwitch';
import { sfx } from '../lib/sound';
import { asset } from '../lib/asset';

/** Sign in with Google — handled entirely by the server (OAuth code flow). */
function GoogleButton() {
  const { L } = useApp();
  // The static (GitHub Pages) version has no server to talk to Google.
  if (import.meta.env.VITE_STATIC === '1') return null;
  return (
    <>
      <a className="btn google" href="/api/auth/google">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
        {L('Continue with Google', 'الدخول بحساب Google')}
      </a>
      <div className="or"><span>{L('or', 'أو')}</span></div>
    </>
  );
}

function googleError(code: string | null, L: (en: string, ar: string) => string) {
  if (code === 'google_not_configured') return L('Google sign-in isn’t set up on the server yet.', 'الدخول بحساب Google لسه متظبطش على السيرفر.');
  if (code === 'google_cancelled') return L('Google sign-in was cancelled.', 'اتلغى الدخول بحساب Google.');
  if (code === 'google_failed') return L('Google sign-in failed. Try again.', 'الدخول بحساب Google منجحش. جرّب تاني.');
  return '';
}

function AuthFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="auth" style={{ backgroundImage: `url(${asset('/backgrounds/login.jpg')})` }}>
      <div className="auth-shade" />
      <div className="auth-top"><Logo /><LangSwitch /></div>
      <main className="auth-card glass">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

function useSubmit() {
  const { L } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
    } catch (e) {
      sfx.error();
      setErr(errorText(e instanceof ApiError ? e.code : 'network', L));
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, run };
}

export function LoginPage() {
  const { L, setUser, prefs } = useApp();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, err, run } = useSubmit();
  const [params] = useSearchParams();
  const gErr = googleError(params.get('error'), L);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const r = await api<{ user: User }>('/auth/login', { body: { email, password } });
      setUser(r.user);
      sfx.success();
      nav(r.user.companion || prefs.companion ? '/app' : '/welcome');
    });
  };
  return (
    <AuthFrame title={L('Welcome back', 'أهلًا بيك تاني')}>
      {gErr && <p className="form-err" role="alert">{gErr}</p>}
      <GoogleButton />
      <form onSubmit={submit} className="form">
        <label>{L('Email', 'البريد الإلكتروني')}<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" /></label>
        <label>{L('Password', 'كلمة المرور')}<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" /></label>
        {err && <p className="form-err" role="alert">{err}</p>}
        <button className="btn gold" disabled={busy}>{busy ? '…' : L('Log in', 'دخول')}</button>
      </form>
      <div className="auth-links">
        {import.meta.env.VITE_STATIC !== '1' && <Link to="/forgot">{L('Forgot your password?', 'نسيت كلمة المرور؟')}</Link>}
        <Link to="/register">{L('New here? Create an account', 'جديد؟ اعمل حساب')}</Link>
        <Link to={prefs.companion ? '/app' : '/welcome'}>{L('Continue as a guest', 'كمّل كضيف')}</Link>
      </div>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const { L, setUser, prefs, user } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const { busy, err, run } = useSubmit();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const r = await api<{ user: User }>('/auth/register', {
        body: { name, email, password, lang: prefs.lang, companion: prefs.companion, sound: prefs.sound, motion: prefs.motion, onboarded: prefs.onboarded },
      });
      setUser(r.user);
      sfx.success();
      nav(prefs.companion ? '/app' : '/welcome');
    });
  };
  return (
    <AuthFrame title={L('Create your account', 'اعمل حسابك')}>
      {user?.guest && <p className="muted">{L('Everything you did as a guest will be kept in your new account.', 'كل اللي عملته كضيف هيتحفظ في حسابك الجديد.')}</p>}
      <GoogleButton />
      <form onSubmit={submit} className="form">
        <label>{L('Name', 'الاسم')}<input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" /></label>
        <label>{L('Email', 'البريد الإلكتروني')}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" autoComplete="email" /></label>
        <label>{L('Password (8+ characters)', 'كلمة المرور (8 حروف أو أكتر)')}<input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" autoComplete="new-password" /></label>
        <label className="check">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
          <span>{L('I agree to the community rules and to MAWTEN saving my progress.', 'أوافق على قواعد المجتمع وعلى إن موطن يحفظ تقدّمي.')}</span>
        </label>
        {err && <p className="form-err" role="alert">{err}</p>}
        <button className="btn gold" disabled={busy || !agree}>{busy ? '…' : L('Create account', 'إنشاء الحساب')}</button>
      </form>
      <div className="auth-links"><Link to="/login">{L('I already have an account', 'عندي حساب بالفعل')}</Link></div>
    </AuthFrame>
  );
}

export function ForgotPage() {
  const { L } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, err, run } = useSubmit();
  return (
    <AuthFrame title={L('Reset your password', 'استعادة كلمة المرور')}>
      {sent ? (
        <p>{L('If this email has an account, a reset link is on its way. Check your inbox.', 'لو البريد ده عليه حساب، هيوصلك رابط لإعادة التعيين. شوف بريدك.')}</p>
      ) : (
        <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/auth/forgot', { body: { email } }); setSent(true); }); }}>
          <label>{L('Email', 'البريد الإلكتروني')}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" /></label>
          {err && <p className="form-err">{err}</p>}
          <button className="btn gold" disabled={busy}>{L('Send link', 'ابعت الرابط')}</button>
        </form>
      )}
      <div className="auth-links"><Link to="/login">{L('Back to log in', 'رجوع لتسجيل الدخول')}</Link></div>
    </AuthFrame>
  );
}

export function ResetPage() {
  const { L, toast } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const { busy, err, run } = useSubmit();
  return (
    <AuthFrame title={L('Choose a new password', 'اختار كلمة مرور جديدة')}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/auth/reset', { body: { token: params.get('token'), password } }); toast(L('Password changed. Log in now.', 'اتغيرت كلمة المرور. سجّل دخولك.'), 'ok'); nav('/login'); }); }}>
        <label>{L('New password', 'كلمة المرور الجديدة')}<input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" autoComplete="new-password" /></label>
        {err && <p className="form-err">{err}</p>}
        <button className="btn gold" disabled={busy}>{L('Save', 'حفظ')}</button>
      </form>
    </AuthFrame>
  );
}

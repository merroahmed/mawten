import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, type CharacterId, type User } from './api';
import { setSoundEnabled } from './sound';

export type Lang = 'ar' | 'en';

/** Preferences a visitor has before (or without) an account; mirrored to the server user when there is one. */
interface Prefs {
  lang: Lang;
  companion: CharacterId | null;
  sound: boolean;
  motion: boolean;
  onboarded: boolean;
  tourDone: boolean;
}
const LS = 'mawten.prefs.v1';
const loadPrefs = (): Prefs => {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const base: Prefs = { lang: 'ar', companion: null, sound: true, motion: !reduce, onboarded: false, tourDone: false };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(LS) || '{}') };
  } catch {
    return base;
  }
};

interface Toast { id: number; text: string; tone: 'ok' | 'info' | 'warn' }

interface AppCtx {
  user: User | null;
  ready: boolean;
  prefs: Prefs;
  lang: Lang;
  L: (en: string, ar: string) => string;
  t: (bi: { ar: string; en: string } | undefined | null) => string;
  setPrefs: (p: Partial<Prefs>) => Promise<void>;
  setUser: (u: User | null) => void;
  refreshUser: () => Promise<void>;
  toast: (text: string, tone?: Toast['tone']) => void;
  toasts: Toast[];
}

const Ctx = createContext<AppCtx | null>(null);
let toastId = 0;

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [prefs, setPrefsState] = useState<Prefs>(loadPrefs);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const adoptUser = useCallback((u: User | null) => {
    setUserState(u);
    if (u) {
      // A real (or guest) server user is the source of truth for prefs.
      setPrefsState((p) => {
        const next = {
          ...p,
          lang: u.lang,
          companion: u.companion ?? p.companion,
          sound: u.sound,
          motion: u.motion,
          onboarded: u.onboarded || p.onboarded,
          tourDone: u.tourDone || p.tourDone,
        };
        localStorage.setItem(LS, JSON.stringify(next));
        return next;
      });
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const r = await api<{ user: User | null }>('/me');
      adoptUser(r.user);
    } catch {
      /* offline: keep local prefs */
    }
  }, [adoptUser]);

  useEffect(() => {
    refreshUser().finally(() => setReady(true));
  }, [refreshUser]);

  const setPrefs = useCallback(
    async (p: Partial<Prefs>) => {
      setPrefsState((prev) => {
        const next = { ...prev, ...p };
        localStorage.setItem(LS, JSON.stringify(next));
        return next;
      });
      // Only touch the server once the visitor has started (a guest user is created on first write).
      if (user || p.onboarded || p.companion) {
        try {
          const r = await api<{ user: User }>('/me', { method: 'PATCH', body: p });
          setUserState(r.user);
        } catch {
          /* keep local */
        }
      }
    },
    [user],
  );

  useEffect(() => {
    document.documentElement.lang = prefs.lang;
    document.documentElement.dir = prefs.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('reduce-motion', !prefs.motion);
    setSoundEnabled(prefs.sound);
  }, [prefs.lang, prefs.motion, prefs.sound]);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const value = useMemo<AppCtx>(() => {
    const lang = prefs.lang;
    return {
      user,
      ready,
      prefs,
      lang,
      L: (en, ar) => (lang === 'ar' ? ar : en),
      t: (bi) => (bi ? (lang === 'ar' ? bi.ar || bi.en : bi.en || bi.ar) : ''),
      setPrefs,
      setUser: adoptUser,
      refreshUser,
      toast,
      toasts,
    };
  }, [user, ready, prefs, setPrefs, adoptUser, refreshUser, toast, toasts]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

/** Friendly text for API error codes. */
export function errorText(code: string, L: (en: string, ar: string) => string) {
  const m: Record<string, [string, string]> = {
    bad_email: ['Please enter a valid email.', 'من فضلك اكتب بريدًا إلكترونيًا صحيحًا.'],
    weak_password: ['Password must be at least 8 characters.', 'كلمة المرور لازم تكون 8 حروف على الأقل.'],
    name_required: ['Please enter your name.', 'من فضلك اكتب اسمك.'],
    email_taken: ['This email already has an account.', 'البريد ده مسجل قبل كده.'],
    bad_credentials: ['Wrong email or password.', 'البريد أو كلمة المرور غير صحيحة.'],
    too_many: ['Too many tries. Please wait a bit.', 'محاولات كتير. استنى شوية وجرب تاني.'],
    bad_token: ['This link is invalid or expired.', 'الرابط غير صالح أو انتهت صلاحيته.'],
    login_required: ['Please log in first.', 'سجّل دخولك الأول.'],
    content_pending: ['This lesson’s content is coming soon.', 'محتوى الدرس ده هيتضاف قريبًا.'],
    level_locked: ['Finish the previous level first.', 'خلّص المستوى اللي قبله الأول.'],
    submission_too_short: ['Write a bit more about what you did (10+ characters).', 'اكتب أكتر شوية عن اللي عملته (10 حروف على الأقل).'],
    bad_image: ['Use a PNG, JPG or WebP image under 2 MB.', 'استخدم صورة PNG أو JPG أو WebP أقل من 2 ميجا.'],
    too_large: ['That file is too large.', 'الملف كبير جدًا.'],
    network: ['Connection problem. Try again.', 'مشكلة في الاتصال. جرّب تاني.'],
  };
  const v = m[code];
  return v ? L(v[0], v[1]) : L('Something went wrong.', 'حصلت مشكلة.');
}

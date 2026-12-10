import { useApp } from '../lib/app';

export default function LangSwitch() {
  const { lang, setPrefs } = useApp();
  return (
    <div className="lang-switch" role="group" aria-label="Language / اللغة">
      <button className={lang === 'ar' ? 'on' : ''} onClick={() => setPrefs({ lang: 'ar' })} lang="ar">ع</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setPrefs({ lang: 'en' })} lang="en">EN</button>
    </div>
  );
}

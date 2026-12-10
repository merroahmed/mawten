import { useGame } from '../engine/store';
import { sfx } from '../engine/sound';

/** Arabic / English switch. Arabic is the default language. */
export default function LangToggle({ className = '' }: { className?: string }) {
  const { lang, set } = useGame();
  return (
    <div className={`lang-toggle ${className}`} role="group" aria-label="Language / اللغة">
      <button
        aria-pressed={lang === 'ar'}
        className={lang === 'ar' ? 'on' : ''}
        onClick={() => {
          sfx.click();
          set((p) => ({ ...p, lang: 'ar' }));
        }}
        lang="ar"
      >
        عربي
      </button>
      <button
        aria-pressed={lang === 'en'}
        className={lang === 'en' ? 'on' : ''}
        onClick={() => {
          sfx.click();
          set((p) => ({ ...p, lang: 'en' }));
        }}
        lang="en"
      >
        EN
      </button>
    </div>
  );
}

import { useGame } from '../../engine/store';
import { content001ByLang } from '../../cases/case001';

/** Document text for the active language. */
export function useContent() {
  const { lang } = useGame();
  return content001ByLang[lang];
}

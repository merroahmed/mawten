import type { CaseData } from '../../engine/types';
import { COVER, DESK, SCENE } from './assets';
import { STORY_LINES } from './story';
import { DOCUMENTS, DOC_GROUPS } from './documents';
import { BOARD_SOURCES, INFO_CARDS, SUSPECTS } from './people';
import { SOLUTION } from './solution';

const partyMurder: CaseData = {
  id: 'party-murder',
  number: '001',
  title: { en: 'The Party Murder', ar: 'قتيل الحفل' },
  subtitle: { en: 'A crime on the night of the great celebration', ar: 'جريمة في ليلة الاحتفال الكبرى' },
  cover: COVER,
  story: { scene: SCENE, lines: STORY_LINES, audioBase: 'narration/party-murder' },
  desk: DESK,
  docGroups: DOC_GROUPS,
  documents: DOCUMENTS,
  infoCards: INFO_CARDS,
  suspects: SUSPECTS,
  board: BOARD_SOURCES,
  solution: SOLUTION,
  siteGameId: 'case-001',
};

export default partyMurder;

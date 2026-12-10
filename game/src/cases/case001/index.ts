import type { CaseDefinition, Lang } from '../../engine/types';
import { case001 } from './case';
import { case001Ar } from './case.ar';
import { contentEn, type CaseContent } from './content';
import { contentAr } from './content.ar';

export const case001ByLang: Record<Lang, CaseDefinition> = { en: case001, ar: case001Ar };
export const content001ByLang: Record<Lang, CaseContent> = { en: contentEn, ar: contentAr };

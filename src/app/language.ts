// The languages of the game: which one a phone wants, and what each calls itself.
import type { Lang } from '../contract';

export const LANGUAGES: readonly (readonly [Lang, string])[] = [['en', 'English'], ['da', 'Dansk'], ['fa', 'فارسی']];
export const isLang = (v: unknown): v is Lang => LANGUAGES.some(([id]) => id === v);
/** The first of the phone's languages that is not English and that he knows; English if there is none. */
export const wantedBy = (phone: readonly string[]): Lang => phone.map(l => l.toLowerCase().split('-')[0]).find((l): l is Lang => l !== 'en' && isLang(l)) ?? 'en';
export const directionOf = (lang: Lang): 'ltr' | 'rtl' => (lang === 'fa' ? 'rtl' : 'ltr');

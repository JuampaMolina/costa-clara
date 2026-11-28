export type Lang = 'es' | 'en' | 'ca';

export const DEFAULT_LANG: Lang = 'es';
export const SUPPORTED_LANGS: readonly Lang[] = ['es', 'en', 'ca'];

export const LANG_LOCALES: Record<Lang, string> = {
  es: 'es-ES',
  en: 'en-GB',
  ca: 'ca-ES',
};

/**
 * Diccionario base (ES) en el bundle inicial. EN/CA viven en módulos aparte y
 * se cargan con `import()` al cambiar de idioma.
 */
export { ES_TRANSLATIONS } from './translations.es';
export type { TranslationKey } from './translations.es';

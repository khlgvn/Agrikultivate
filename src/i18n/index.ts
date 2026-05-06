import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ceb from './locales/ceb.json';
import fil from './locales/fil.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ceb: { translation: ceb },
      fil: { translation: fil },
      tl: { translation: fil },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ceb', 'fil', 'tl'],
    nonExplicitSupportedLngs: true,
    // Detection order: localStorage → navigator language → fallback
    detection: {
  order: ['localStorage', 'navigator'],
  lookupLocalStorage: 'agrikultivate_lang',
  caches: ['localStorage'],
  convertDetectedLanguage: (lng: string) => {
    const lang = lng.split('-')[0];
    if (lang === 'tl') return 'fil';
    return lang;
  },
},
    interpolation: {
      escapeValue: false, // React already escapes
    },
  });

export default i18n;

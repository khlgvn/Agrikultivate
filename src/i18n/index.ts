import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ceb from './locales/ceb.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ceb: { translation: ceb },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ceb'],
    // Detection order: localStorage → navigator language → fallback
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'agrikultivate_lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false, // React already escapes
    },
  });

export default i18n;

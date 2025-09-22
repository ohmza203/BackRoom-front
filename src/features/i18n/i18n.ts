import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

let currentLocale = 'th';

export function setLocale(locale: string) {
  currentLocale = locale;
  i18n.changeLanguage(locale);
}

export function getLocale() {
  return currentLocale;
}

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'th',
    debug: import.meta.env.DEV,
    ns: ['common', 'validation', 'layout', 'files', 'profile', 'auth', 'admin'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    backend: {
      loadPath: '/api/i18n/{{lng}}/{{ns}}',
    },
    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'sessionStorage', 'navigator', 'htmlTag'],
      caches: ['cookie', 'localStorage'],
    }
  });

export default i18n;

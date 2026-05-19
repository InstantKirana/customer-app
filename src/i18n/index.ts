import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { Storage, StorageKeys } from '../services/storage';
import en from './en.json';
import hi from './hi.json';

const savedLang = Storage.getString(StorageKeys.LANGUAGE) ?? 'hi'; // Hindi first

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: savedLang,
  fallbackLng: 'hi',
  interpolation: { escapeValue: false },
});

export const changeLanguage = (lang: 'en' | 'hi') => {
  i18n.changeLanguage(lang);
  Storage.setString(StorageKeys.LANGUAGE, lang);
};

export default i18n;

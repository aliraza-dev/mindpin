import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import arCommon from './ar/common.json';
import arHome from './ar/home.json';
import arMap from './ar/map.json';
import arNotes from './ar/notes.json';
import arPeople from './ar/people.json';
import arPlaces from './ar/places.json';
import arProfile from './ar/profile.json';
import arSave from './ar/save.json';
import arSettings from './ar/settings.json';
import arVisits from './ar/visits.json';
import enCommon from './en/common.json';
import enHome from './en/home.json';
import enMap from './en/map.json';
import enNotes from './en/notes.json';
import enPeople from './en/people.json';
import enPlaces from './en/places.json';
import enProfile from './en/profile.json';
import enSave from './en/save.json';
import enSettings from './en/settings.json';
import enVisits from './en/visits.json';
import urCommon from './ur/common.json';
import urHome from './ur/home.json';
import urMap from './ur/map.json';
import urNotes from './ur/notes.json';
import urPeople from './ur/people.json';
import urPlaces from './ur/places.json';
import urProfile from './ur/profile.json';
import urSave from './ur/save.json';
import urSettings from './ur/settings.json';
import urVisits from './ur/visits.json';

// All user-facing text lives in translation files, one per feature: src/i18n/<language>/<feature>.json.
// English is written by hand. Urdu and Arabic are machine-made and are built from
// scripts/translations/ (see src/i18n/TRANSLATIONS.md); add each new feature file to
// `resources` below, in every language.
export const resources = {
  en: {
    common: enCommon,
    home: enHome,
    map: enMap,
    notes: enNotes,
    people: enPeople,
    places: enPlaces,
    profile: enProfile,
    save: enSave,
    settings: enSettings,
    visits: enVisits,
  },
  ur: {
    common: urCommon,
    home: urHome,
    map: urMap,
    notes: urNotes,
    people: urPeople,
    places: urPlaces,
    profile: urProfile,
    save: urSave,
    settings: urSettings,
    visits: urVisits,
  },
  ar: {
    common: arCommon,
    home: arHome,
    map: arMap,
    notes: arNotes,
    people: arPeople,
    places: arPlaces,
    profile: arProfile,
    save: arSave,
    settings: arSettings,
    visits: arVisits,
  },
} as const;

// The languages the app has text for. Any other phone language is shown in English.
export const LANGUAGES = ['en', 'ur', 'ar'] as const;

const RTL_LANGUAGES = new Set(['ar', 'fa', 'he', 'ur']);

export function isRtlLanguage(language: string): boolean {
  return RTL_LANGUAGES.has(language.split('-')[0].toLowerCase());
}

export const i18n = i18next;

// A plainly typed way to translate from code outside React components.
export type Translate = (key: string, options?: Record<string, unknown>) => string;

export const translate: Translate = (key, options) => i18n.t(key, options ?? {});

export async function initI18n(language: string): Promise<void> {
  if (i18n.isInitialized) {
    await i18n.changeLanguage(language);
    return;
  }
  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'en',
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

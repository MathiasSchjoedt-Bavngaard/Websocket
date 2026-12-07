/**
 * Preloaded translations for synchronous i18n initialization
 * Supports European languages: Danish (default), English, German, French
 */

import da from '../assets/locales/da.json' with { type: 'json' };
import enUS from '../assets/locales/en-us.json' with { type: 'json' };
import de from '../assets/locales/de.json' with { type: 'json' };
import fr from '../assets/locales/fr.json' with { type: 'json' };

export const translations = {
  'da': da,
  'en-us': enUS,
  'de': de,
  'fr': fr
};

export const supportedLanguages = Object.keys(translations);

export const languageDisplayNames = {
  'da': 'Dansk',
  'en-us': 'English',
  'de': 'Deutsch',
  'fr': 'Français'
};

export const chromeLocaleMapping = {
  'da': 'da',
  'en-us': 'en',
  'de': 'de',
  'fr': 'fr'
};

export const reverseChromeMapping = {
  'da': 'da',
  'da-DK': 'da',
  'da_DK': 'da',
  'en': 'en-us',
  'en-US': 'en-us',
  'en_US': 'en-us',
  'en-GB': 'en-us',
  'en_GB': 'en-us',
  'de': 'de',
  'de-DE': 'de',
  'de_DE': 'de',
  'de-AT': 'de',
  'de-CH': 'de',
  'fr': 'fr',
  'fr-FR': 'fr',
  'fr_FR': 'fr',
  'fr-BE': 'fr',
  'fr-CH': 'fr'
};

export const isChromeI18nSupported = () => {
  try {
    return typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage;
  } catch (error) {
    return false;
  }
};

export const getChromeUILanguageFlat = () => {
  if (!isChromeI18nSupported()) return null;

  try {
    const chromeLocale = chrome.i18n.getUILanguage();
    return reverseChromeMapping[chromeLocale] || 'da';
  } catch (error) {
    return null;
  }
};

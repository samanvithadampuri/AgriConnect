import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import english from './locales/en/translation.json'
import telugu from './locales/te/translation.json'
import hindi from './locales/hi/translation.json'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: english
      },
      te: {
        translation: telugu
      },
      hi: {
        translation: hindi
      }
    },

    lng: localStorage.getItem('selectedLanguage') || 'en',

    fallbackLng: 'en',

    interpolation: {
      escapeValue: false
    }
  })

export default i18n
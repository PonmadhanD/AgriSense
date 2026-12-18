import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations'

const STORAGE_KEY = 'agrisense.language'
const SUPPORTED = ['en', 'ta']

const LanguageContext = createContext(null)

function readInitialLanguage() {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (SUPPORTED.includes(saved)) return saved
  } catch {
    // Storage can be blocked in private modes; fall through to the default.
  }
  const browser = window.navigator.language?.toLowerCase() ?? ''
  return browser.startsWith('ta') ? 'ta' : 'en'
}

function lookup(dictionary, key) {
  if (!dictionary) return undefined
  return key.split('.').reduce((value, part) => (value == null ? undefined : value[part]), dictionary)
}

function interpolate(template, vars) {
  if (typeof template !== 'string' || !vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  )
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    document.title =
      language === 'ta'
        ? 'AgriSense — மண் ஆரோக்கியம் & பயிர் ஆலோசனை'
        : 'AgriSense — Soil Health & Crop Advisory'
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Persisting is best-effort; the app still works without storage.
    }
  }, [language])

  const setLanguage = useCallback((next) => {
    if (SUPPORTED.includes(next)) setLanguageState(next)
  }, [])

  const t = useCallback(
    (key, vars) => {
      const value =
        lookup(translations[language], key) ??
        lookup(translations.en, key) ??
        key
      return interpolate(value, vars)
    },
    [language],
  )

  const td = useCallback(
    (value) => {
      if (value === null || value === undefined) return value
      if (language === 'en') return value
      return translations.ta.data?.[value] ?? value
    },
    [language],
  )

  const locale = language === 'ta' ? 'ta-IN' : 'en-IN'

  const value = useMemo(
    () => ({ language, setLanguage, t, td, locale }),
    [language, setLanguage, t, td, locale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider')
  }
  return context
}

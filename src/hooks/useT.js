import en from '../locales/en.json'
import ta from '../locales/ta.json'
import { useLanguageStore } from '../stores/languageStore.js'

const dict = { en, ta }

/** Translation hook: t('nav.shop'), t('common.lowStock', { n: 3 }). Also returns `lang` and a bilingual picker `pick(en, ta)`. */
export function useT() {
  const lang = useLanguageStore((s) => s.lang)
  const t = (key, vars) => {
    let s = dict[lang]?.[key] ?? dict.en[key] ?? key
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v)
    return s
  }
  const pick = (enText, taText) => (lang === 'ta' && taText ? taText : enText)
  return { t, lang, pick }
}

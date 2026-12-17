import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'

export const useLanguageStore = create(
  persist(
    (set, get) => ({
      lang: 'en',
      setLang: (lang) => {
        set({ lang })
        if (typeof document !== 'undefined') document.documentElement.lang = lang === 'ta' ? 'ta' : 'en'
      },
      toggle: () => get().setLang(get().lang === 'en' ? 'ta' : 'en'),
    }),
    persistOptions('lang')
  )
)

import { Languages } from 'lucide-react'
import { useLanguageStore } from '../../stores/languageStore.js'
import { useT } from '../../hooks/useT.js'
import { cn } from '../../utils/format.js'

export default function LanguageSwitch({ className, light }) {
  const toggle = useLanguageStore((s) => s.toggle)
  const { t, lang } = useT()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('lang.label')}
      className={cn('inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition', light ? 'text-ivory hover:bg-ivory/10' : 'text-deep hover:bg-deep/5', className)}
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className={lang === 'en' ? 'tamil' : ''} lang={lang === 'en' ? 'ta' : 'en'}>{t('lang.switch')}</span>
    </button>
  )
}

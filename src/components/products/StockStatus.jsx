import { cn } from '../../utils/format.js'
import { useT } from '../../hooks/useT.js'

export default function StockStatus({ stock, className }) {
  const { t } = useT()
  const state = stock <= 0 ? 'out' : stock <= 10 ? 'low' : 'in'
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', state === 'out' ? 'text-terracotta-deep' : state === 'low' ? 'text-gold-deep' : 'text-forest', className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', state === 'out' ? 'bg-terracotta-deep' : state === 'low' ? 'bg-gold' : 'bg-forest')} aria-hidden="true" />
      {state === 'out' ? t('common.outOfStock') : state === 'low' ? t('common.lowStock', { n: stock }) : t('common.inStock')}
    </span>
  )
}

import { cn } from '../../utils/format.js'

/** Weight / volume chips. Out-of-stock variants stay selectable (to show status) but are styled muted. */
export default function VariantSelector({ product, value, onChange, size = 'md', label = 'Select size' }) {
  return (
    <div role="radiogroup" aria-label={`${label} for ${product.name}`} className="flex flex-wrap gap-2">
      {product.variants.map((v) => {
        const active = v.sku === value
        return (
          <button
            key={v.sku}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={(e) => { e.preventDefault(); onChange(v.sku) }}
            className={cn(
              'rounded-full border transition-all duration-200',
              size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm',
              active ? 'border-deep bg-deep text-ivory' : 'border-line bg-ivory text-deep hover:border-deep/50',
              v.stock <= 0 && !active && 'text-muted line-through decoration-1'
            )}
          >
            {v.label}
          </button>
        )
      })}
    </div>
  )
}

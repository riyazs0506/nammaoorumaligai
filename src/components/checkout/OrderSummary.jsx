import { Link } from 'react-router-dom'
import Picture from '../ui/Picture.jsx'
import { formatINR } from '../../utils/format.js'

/** Compact list of order/cart items with totals. */
export default function OrderSummary({ items, totals }) {
  return (
    <div>
      <ul className="divide-y divide-line">
        {items.map((l) => (
          <li key={l.key} className="flex items-center gap-3 py-3">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-paper">
              <Picture base={l.image} alt="" widths={[400]} sizes="56px" />
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-deep px-1 text-[10px] font-bold text-ivory">{l.qty}</span>
            </span>
            <span className="min-w-0 flex-1 text-sm">
              {l.slug && l.type !== 'combo' ? <Link to={`/products/${l.slug}`} className="block truncate font-medium text-deep hover:underline">{l.name}</Link> : <span className="block truncate font-medium text-deep">{l.name}</span>}
              <span className="text-muted">{l.variant}</span>
            </span>
            <span className="text-sm font-semibold tabular-nums">{formatINR(l.price * l.qty)}</span>
          </li>
        ))}
      </ul>
      {totals && (
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatINR(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-forest"><dt>Discount</dt><dd className="tabular-nums">− {formatINR(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{totals.shipping ? formatINR(totals.shipping) : 'Free'}</dd></div>
          {totals.codFee > 0 && <div className="flex justify-between"><dt className="text-muted">COD fee</dt><dd className="tabular-nums">{formatINR(totals.codFee)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-deep"><dt>Total</dt><dd className="tabular-nums">{formatINR(totals.total)}</dd></div>
        </dl>
      )}
    </div>
  )
}

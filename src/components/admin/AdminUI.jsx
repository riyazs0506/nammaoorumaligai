import { cn } from '../../utils/format.js'

export function AdminHeader({ title, desc, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <title>{`${title} · Admin (demo) | Namma Ooru Maligai`}</title>
      <div>
        <h1 className="font-display text-3xl text-deep md:text-4xl">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ title, action, className, children }) {
  return (
    <section className={cn('rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)] md:p-6', className)} aria-label={typeof title === 'string' ? title : undefined}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-deep">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Stat({ label, value, sub, icon: Icon }) {
  return (
    <div className="rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-forest" aria-hidden="true" />}
      </div>
      <p className="mt-2 font-display text-3xl tabular-nums text-deep">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

/** Plain accessible table. columns: [{ key, label, render?, className?, align? }] */
export function Table({ columns, rows, rowKey = 'id', empty = 'Nothing here yet.', caption }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-ivory shadow-[var(--shadow-inner-line)]">
      <table className="w-full min-w-[640px] text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={cn('px-4 py-3 font-semibold', c.align === 'right' && 'text-right')}>{c.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-muted">{empty}</td></tr>}
          {rows.map((r) => (
            <tr key={typeof rowKey === 'function' ? rowKey(r) : r[rowKey]} className="transition hover:bg-cream/50">
              {columns.map((c) => <td key={c.key} className={cn('px-4 py-3 align-middle', c.align === 'right' && 'text-right tabular-nums', c.className)}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const chartTheme = {
  mark: '#34513B',
  markSoft: 'rgba(52,81,59,0.14)',
  grid: '#E5DCC6',
  axis: '#56635A',
  tooltip: { background: '#FFFCF5', border: '1px solid #E5DCC6', borderRadius: 12, fontSize: 12, color: '#28352B' },
}

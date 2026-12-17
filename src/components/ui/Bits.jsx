import { useId, useState, Children, cloneElement, isValidElement } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronRight, Minus, Plus, Info } from 'lucide-react'
import { cn, formatINR } from '../../utils/format.js'
import { useInView } from '../../hooks/useMisc.js'

/* ── Animated price ─────────────────────────────────────────────────────── */
export function Price({ value, mrp, className, size = 'md' }) {
  const s = { sm: 'text-base', md: 'text-lg', lg: 'text-3xl' }[size]
  return (
    <span className={cn('inline-flex items-baseline gap-2', className)}>
      <span className="relative inline-block overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} className={cn('inline-block font-semibold text-deep tabular-nums', s)} initial={{ y: '-60%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '60%', opacity: 0 }} transition={{ duration: 0.28 }}>
            {formatINR(value)}
          </motion.span>
        </AnimatePresence>
      </span>
      {mrp > value && (
        <span className="text-sm text-muted line-through tabular-nums">
          <span className="sr-only">MRP </span>
          {formatINR(mrp)}
        </span>
      )}
    </span>
  )
}

/* ── Quantity stepper ───────────────────────────────────────────────────── */
export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md', label = 'Quantity', className }) {
  const h = size === 'sm' ? 'h-9' : 'h-11'
  return (
    <div className={cn('inline-flex items-center rounded-full border border-line bg-ivory', h, className)} role="group" aria-label={label}>
      <button type="button" className="grid h-full w-10 place-items-center rounded-full text-deep transition hover:bg-cream disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Decrease ${label.toLowerCase()}`}>
        <Minus className="h-4 w-4" />
      </button>
      <output className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">{value}</output>
      <button type="button" className="grid h-full w-10 place-items-center rounded-full text-deep transition hover:bg-cream disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase ${label.toLowerCase()}`}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

/* ── Badge ──────────────────────────────────────────────────────────────── */
export function Badge({ tone = 'gold', className, children }) {
  const tones = {
    gold: 'bg-gold text-deep',
    forest: 'bg-forest text-ivory',
    cream: 'bg-ivory/90 text-deep',
    terracotta: 'bg-terracotta-deep text-ivory',
    sage: 'bg-sage-soft text-deep',
    outline: 'border border-deep/20 text-deep',
  }
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.08em]', tones[tone], className)}>{children}</span>
}

/* ── Section heading ────────────────────────────────────────────────────── */
export function SectionHeading({ eyebrow, title, titleTa, desc, action, align = 'left', as: H = 'h2', className, light }) {
  return (
    <div className={cn('mb-10 flex flex-col gap-5 md:mb-14', align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between', className)}>
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className={cn('eyebrow mb-3', light && 'text-gold')} data-reveal>{eyebrow}</p>}
        <H className={cn('display-lg', light && 'text-ivory')} data-reveal style={{ '--reveal-delay': '80ms' }}>{title}</H>
        {titleTa && <p className={cn('tamil mt-2 text-lg', light ? 'text-sage' : 'text-earth')} lang="ta">{titleTa}</p>}
        {desc && <p className={cn('mt-4 text-lg', light ? 'text-ivory/80' : 'text-muted')} data-reveal style={{ '--reveal-delay': '160ms' }}>{desc}</p>}
      </div>
      {action}
    </div>
  )
}

/* ── Reveal wrapper (IntersectionObserver) ──────────────────────────────── */
export function Reveal({ as: Tag = 'div', type, delay = 0, className, children, ...rest }) {
  const [ref, inView] = useInView()
  return (
    <Tag ref={ref} data-reveal={type || ''} className={cn(className, inView && 'is-visible')} style={{ '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/** Observes all [data-reveal] children of the given container. */
export function RevealGroup({ as: Tag = 'div', className, children, stagger = 70, ...rest }) {
  const [ref, inView] = useInView()
  let i = 0
  return (
    <Tag ref={ref} className={className} {...rest}>
      {Children.map(children, (child) =>
        isValidElement(child) ? cloneElement(child, { 'data-reveal': child.props['data-reveal'] ?? '', className: cn(child.props.className, inView && 'is-visible'), style: { ...child.props.style, '--reveal-delay': `${i++ * stagger}ms` } }) : child
      )}
    </Tag>
  )
}

/* ── Accordion ──────────────────────────────────────────────────────────── */
export function Accordion({ items, defaultOpen = 0, className }) {
  const [open, setOpen] = useState(defaultOpen)
  const base = useId()
  return (
    <div className={cn('divide-y divide-line border-y border-line', className)}>
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.title}>
            <h3 className="font-sans text-base">
              <button type="button" id={`${base}-h${i}`} aria-controls={`${base}-p${i}`} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold text-deep transition hover:text-forest">
                <span>{it.title}</span>
                <ChevronDown className={cn('h-5 w-5 shrink-0 transition-transform duration-300', isOpen && 'rotate-180')} aria-hidden="true" />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-h${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <div className="pb-6 text-muted leading-relaxed">{it.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/* ── Breadcrumbs ────────────────────────────────────────────────────────── */
export function Breadcrumbs({ items, className }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm text-muted', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.to} className="inline-flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
            {i < items.length - 1 ? (
              <Link to={it.to} className="transition hover:text-deep hover:underline underline-offset-4">{it.label}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-deep">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ── Empty state ────────────────────────────────────────────────────────── */
export function EmptyState({ icon: Icon, title, body, action, className }) {
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center', className)}>
      {Icon && (
        <div className="relative mb-6 grid h-20 w-20 place-items-center rounded-full bg-gold-soft text-deep">
          <Icon className="h-8 w-8" aria-hidden="true" />
          <span className="absolute inset-0 rounded-full border border-gold/50" style={{ animation: 'pulse-ring 2.4s ease-out infinite' }} />
        </div>
      )}
      <h2 className="font-display text-2xl">{title}</h2>
      {body && <p className="mt-2 text-muted">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* ── Demo notice ────────────────────────────────────────────────────────── */
export function DemoNotice({ children, className }) {
  return (
    <p className={cn('flex items-start gap-2 rounded-2xl bg-gold-soft/60 px-4 py-3 text-sm text-deep', className)} role="note">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/* ── Skeletons & branded loader ─────────────────────────────────────────── */
export const Skeleton = ({ className }) => <div className={cn('skeleton', className)} aria-hidden="true" />

export function ProductCardSkeleton() {
  return (
    <div className="card p-3" aria-hidden="true">
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <Skeleton className="mt-4 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
      <Skeleton className="mt-4 h-10 w-full rounded-full" />
    </div>
  )
}

export function BrandLoader({ label = 'Loading' }) {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-16 w-16">
          <img src="/logo/mark.svg" alt="" width="64" height="64" loading="lazy" className="h-16 w-16 animate-float" />
          <span className="absolute -bottom-2 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full bg-deep/10 blur-[2px]" />
        </div>
        <p className="eyebrow">{label}…</p>
      </div>
    </div>
  )
}

/* ── Form field ─────────────────────────────────────────────────────────── */
export function Field({ label, error, hint, children, className, required }) {
  const id = useId()
  const child = isValidElement(children)
    ? cloneElement(children, { id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined, required })
    : children
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-deep">
        {label}
        {required && <span className="text-terracotta-deep" aria-hidden="true"> *</span>}
      </label>
      {child}
      {hint && !error && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="text-sm text-terracotta-deep" role="alert">{error}</p>}
    </div>
  )
}

/* ── Kolam divider ──────────────────────────────────────────────────────── */
export function KolamDivider({ className }) {
  return (
    <div className={cn('flex items-center justify-center gap-4 text-earth/50', className)} aria-hidden="true">
      <span className="h-px w-16 bg-current" />
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2">
        <circle cx="20" cy="20" r="2" fill="currentColor" />
        <path d="M20 4 C28 12 28 12 36 20 C28 28 28 28 20 36 C12 28 12 28 4 20 C12 12 12 12 20 4 Z" />
        <circle cx="20" cy="20" r="7" />
      </svg>
      <span className="h-px w-16 bg-current" />
    </div>
  )
}

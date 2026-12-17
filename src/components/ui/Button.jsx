import { forwardRef, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/format.js'

const VARIANTS = {
  primary: 'bg-forest text-ivory hover:bg-deep shadow-[0_12px_24px_-12px_rgb(36_61_43/.6)]',
  gold: 'bg-gold text-deep hover:bg-[#e2b448] shadow-[0_12px_24px_-12px_rgb(138_100_16/.6)]',
  terracotta: 'bg-terracotta-deep text-ivory hover:bg-[#7f4230]',
  outline: 'border border-deep/25 text-deep hover:border-deep hover:bg-deep/5',
  light: 'bg-ivory text-deep hover:bg-white shadow-soft',
  ghost: 'text-deep hover:bg-deep/5',
  link: 'text-deep underline-offset-4 hover:underline px-0 py-0 h-auto',
}
const SIZES = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-6 text-[0.95rem] gap-2',
  lg: 'h-13 px-8 text-base gap-2.5',
  icon: 'h-10 w-10 justify-center',
}

/**
 * Button / link-button. `to` renders a router Link, `href` an anchor.
 * `magnetic` adds a subtle pointer-follow effect on fine-pointer devices.
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', to, href, loading, magnetic, className, children, disabled, onPointerMove, onPointerLeave, ...rest },
  ref
) {
  const inner = useRef(null)
  const cls = cn(
    'relative inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-medium transition-[background,color,box-shadow,transform] duration-300 ease-[var(--ease-soft)] active:scale-[.97] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    variant !== 'link' && SIZES[size],
    className
  )
  const magnet = magnetic
    ? {
        onPointerMove: (e) => {
          onPointerMove?.(e)
          if (e.pointerType !== 'mouse' || !inner.current) return
          const r = e.currentTarget.getBoundingClientRect()
          const x = (e.clientX - r.left - r.width / 2) * 0.18
          const y = (e.clientY - r.top - r.height / 2) * 0.3
          e.currentTarget.style.transform = `translate(${x}px, ${y}px)`
        },
        onPointerLeave: (e) => {
          onPointerLeave?.(e)
          e.currentTarget.style.transform = ''
        },
      }
    : { onPointerMove, onPointerLeave }
  const content = (
    <>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span ref={inner} className="inline-flex items-center gap-[inherit]">{children}</span>
    </>
  )
  if (to) return <Link ref={ref} to={to} className={cls} {...magnet} {...rest}>{content}</Link>
  if (href) return <a ref={ref} href={href} className={cls} {...magnet} {...rest}>{content}</a>
  return (
    <button ref={ref} type="button" className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...magnet} {...rest}>
      {content}
    </button>
  )
})

export default Button

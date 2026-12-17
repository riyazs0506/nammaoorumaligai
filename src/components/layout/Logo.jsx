import { Link } from 'react-router-dom'
import { cn } from '../../utils/format.js'

/** Brand mark: rising sun + traditional Tamil house + leaves. */
export function LogoMark({ className, mono }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g stroke="#D8A638" strokeWidth="2.2" strokeLinecap="round">
        <line x1="32" y1="4" x2="32" y2="8" /><line x1="17" y1="10" x2="19.6" y2="13" /><line x1="47" y1="10" x2="44.4" y2="13" />
        <line x1="9" y1="22" x2="13" y2="23" /><line x1="55" y1="22" x2="51" y2="23" />
      </g>
      <circle cx="32" cy="25" r="11" fill="#D8A638" />
      <path d="M9 35 L32 18.5 L55 35 L51 35 L32 22 L13 35 Z" fill={mono ? '#D8A638' : '#B66A50'} />
      <path d="M14 35 L32 22.5 L50 35 Z" fill={mono ? '#C49530' : '#A55F47'} />
      <rect x="18" y="35" width="28" height="15" fill={mono ? '#FFFCF5' : '#34513B'} />
      <path d="M28.5 50 V44 a3.5 3.5 0 0 1 7 0 V50 Z" fill="#D8A638" />
      <path d="M19 57 C9 57 4 51 3 42 C12 42 18 48 19 57 Z" fill={mono ? '#B9C5A5' : '#6E8B3D'} />
      <path d="M45 57 C55 57 60 51 61 42 C52 42 46 48 45 57 Z" fill={mono ? '#B9C5A5' : '#6E8B3D'} />
      <rect x="12" y="50" width="40" height="3" rx="1.5" fill={mono ? '#B9C5A5' : '#80563D'} />
    </svg>
  )
}

export default function Logo({ className, light, compact }) {
  return (
    <Link to="/" className={cn('group inline-flex min-w-0 items-center gap-2 sm:gap-2.5', className)} aria-label="Namma Ooru Maligai — home">
      <LogoMark mono={light} className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:-rotate-6 sm:h-11 sm:w-11" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={cn('whitespace-nowrap font-display text-[1.05rem] tracking-tight min-[400px]:text-[1.2rem] sm:text-[1.35rem]', light ? 'text-ivory' : 'text-deep')}>Namma Ooru Maligai</span>
          <span className={cn('tamil mt-1 whitespace-nowrap text-[0.72rem]', light ? 'text-sage' : 'text-earth')} lang="ta">நம்ம ஊரு மளிகை</span>
        </span>
      )}
    </Link>
  )
}

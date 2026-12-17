import Picture from '../ui/Picture.jsx'
import { Breadcrumbs } from '../ui/Bits.jsx'
import { cn } from '../../utils/format.js'

/** Editorial page header: breadcrumbs, H1, Tamil subtitle, intro and optional photo. */
export default function PageHeader({ crumbs, eyebrow, title, titleTa, intro, image, imageAlt = '', tone = '#EFE3C4', children, className }) {
  return (
    <header className={cn('relative overflow-hidden', className)} style={{ background: tone }}>
      <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
      <div className={cn('container-x relative grid gap-10 py-12 md:py-16', image && 'lg:grid-cols-[1.15fr_1fr] lg:items-center')}>
        <div>
          {crumbs && <Breadcrumbs items={crumbs} className="mb-8" />}
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="display-lg">{title}</h1>
          {titleTa && <p className="tamil mt-2 text-xl text-earth" lang="ta">{titleTa}</p>}
          {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] shadow-soft">
            <Picture base={image} alt={imageAlt} widths={image.includes('/stock/') ? [400, 800, 1600] : [400, 800]} sizes="(min-width:1024px) 45vw, 100vw" width={1600} height={1000} priority className="absolute inset-0" />
          </div>
        )}
      </div>
    </header>
  )
}

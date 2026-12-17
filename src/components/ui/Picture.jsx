import { forwardRef } from 'react'
import { cn } from '../../utils/format.js'

/**
 * Responsive AVIF/WebP picture for generated assets. `base` is a path without
 * suffix, e.g. /images/products/toor-dal/main → main-400.avif, main-800.webp…
 * Always pass width/height (intrinsic ratio) to reserve space and avoid CLS.
 */
const Picture = forwardRef(function Picture(
  { base, alt, widths = [400, 800], sizes = '(min-width: 1024px) 25vw, 50vw', width = 800, height = 800, priority = false, className, imgClassName, style, ...rest },
  ref
) {
  const srcset = (ext) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ')
  const fallback = `${base}-${widths[Math.min(1, widths.length - 1)]}.webp`
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
      <img
        ref={ref}
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={cn('block h-full w-full object-cover', imgClassName)}
        style={style}
        {...rest}
      />
    </picture>
  )
})

export default Picture

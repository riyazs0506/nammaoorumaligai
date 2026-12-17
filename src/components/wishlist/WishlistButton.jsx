import { Heart } from 'lucide-react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useWishlistStore } from '../../stores/wishlistStore.js'
import { cn } from '../../utils/format.js'

export default function WishlistButton({ product, className, size = 'md' }) {
  const on = useWishlistStore((s) => s.ids.includes(product.id))
  const toggle = useWishlistStore((s) => s.toggle)
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        const added = toggle(product.id)
        toast(added ? `${product.name} saved to your wishlist` : `${product.name} removed from your wishlist`)
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      className={cn('grid place-items-center rounded-full bg-ivory/90 text-deep shadow-soft backdrop-blur transition hover:bg-ivory', dim, className)}
    >
      <motion.span key={String(on)} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: [on ? 0.4 : 1, on ? 1.3 : 1, 1] }} transition={{ duration: 0.45 }} className="grid place-items-center">
        <Heart className={cn('h-[1.15rem] w-[1.15rem] transition-colors', on ? 'fill-terracotta-deep text-terracotta-deep' : '')} />
      </motion.span>
    </button>
  )
}

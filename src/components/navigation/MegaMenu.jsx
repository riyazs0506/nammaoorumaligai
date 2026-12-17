import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Boxes, Package } from 'lucide-react'
import Picture from '../ui/Picture.jsx'
import { categoryPhoto } from '../../data/categories.js'
import { useCategories, useProducts } from '../../hooks/useCatalog.js'
import { useT } from '../../hooks/useT.js'

export default function MegaMenu({ onNavigate, id }) {
  const categories = useCategories()
  const products = useProducts()
  const { pick } = useT()
  const sorted = [...categories].sort((a, b) => a.order - b.order)
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: -8, clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }}
      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 0 0 28px 28px)' }}
      exit={{ opacity: 0, y: -6, clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-x-0 top-full border-t border-line bg-ivory shadow-lift"
    >
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="eyebrow mb-5">Shop by category</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 xl:grid-cols-3">
            {sorted.map((c, i) => (
              <motion.li key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.03 }}>
                <Link to={`/categories/${c.slug}`} onClick={onNavigate} className="group flex items-center gap-4 rounded-2xl p-2 transition hover:bg-cream">
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                    <Picture base={categoryPhoto(c)} alt="" widths={[400]} sizes="64px" width={400} height={300} imgClassName="transition-transform duration-700 group-hover:scale-110" />
                  </span>
                  <span>
                    <span className="block font-display text-[1.05rem] text-deep">{pick(c.name, c.nameTa)}</span>
                    <span className="tamil block text-xs text-earth" lang="ta">{c.nameTa}</span>
                    <span className="mt-0.5 block text-xs text-muted">{products.filter((p) => p.category === c.slug).length} products</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-sm font-medium">
            <Link to="/shop" onClick={onNavigate} className="inline-flex items-center gap-1.5 text-deep hover:underline underline-offset-4">Shop all products <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/combo-packs" onClick={onNavigate} className="inline-flex items-center gap-1.5 text-deep hover:underline underline-offset-4"><Package className="h-4 w-4" />Combo packs</Link>
            <Link to="/build-your-box" onClick={onNavigate} className="inline-flex items-center gap-1.5 text-deep hover:underline underline-offset-4"><Boxes className="h-4 w-4" />Build your Maligai Box</Link>
            <Link to="/recipes" onClick={onNavigate} className="inline-flex items-center gap-1.5 text-deep hover:underline underline-offset-4">Shop by recipe</Link>
          </div>
        </div>
        <Link to="/categories/erode-turmeric" onClick={onNavigate} className="group relative hidden overflow-hidden rounded-[1.6rem] lg:block">
          <Picture base="/images/stock/ing-turmeric-roots-powder" alt="Erode turmeric roots and powder" widths={[400, 800]} sizes="340px" width={800} height={533} className="absolute inset-0" imgClassName="transition-transform duration-[1200ms] group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/20 to-transparent" />
          <span className="relative flex h-full min-h-[300px] flex-col justify-end p-6 text-ivory">
            <span className="eyebrow text-gold">Signature collection</span>
            <span className="mt-2 font-display text-2xl text-ivory">The Erode Golden Collection</span>
            <span className="tamil mt-1 text-sm text-sage" lang="ta">ஈரோடு மஞ்சள்</span>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
          </span>
        </Link>
      </div>
    </motion.div>
  )
}

/** Animates a ghost of the product image into the header cart icon. */
export function flyToCart(sourceEl) {
  if (typeof window === 'undefined' || !sourceEl) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const targets = [...document.querySelectorAll('[data-cart-target]')].filter((el) => el.offsetParent !== null)
  const target = targets[0]
  if (!target) return
  const img = sourceEl.tagName === 'IMG' ? sourceEl : sourceEl.querySelector('img')
  if (!img) return
  const a = img.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const ghost = img.cloneNode()
  ghost.removeAttribute('srcset')
  ghost.src = img.currentSrc || img.src
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    objectFit: 'cover', borderRadius: '18px', zIndex: 9999, pointerEvents: 'none', boxShadow: '0 20px 40px -10px rgba(36,61,43,.35)',
  })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const anim = ghost.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 80}px) scale(.55)`, opacity: 0.95, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.4 },
    ],
    { duration: 720, easing: 'cubic-bezier(.6,.05,.3,1)' }
  )
  anim.onfinish = () => {
    ghost.remove()
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 320 })
  }
}

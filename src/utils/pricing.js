/**
 * Pure cart maths — shared by the cart drawer, cart page, checkout and the
 * future backend contract. Lines must already be resolved to { price, qty, category }.
 */
export function validateCoupon(coupon, lines, subtotal) {
  if (!coupon) return { ok: false, reason: 'Enter a coupon code.' }
  if (!coupon.active) return { ok: false, reason: 'This coupon is no longer active.' }
  if (subtotal < (coupon.minOrder || 0)) return { ok: false, reason: `Add items worth ₹${coupon.minOrder - subtotal} more to use ${coupon.code}.` }
  if (coupon.category && !lines.some((l) => l.category === coupon.category)) return { ok: false, reason: `${coupon.code} applies to ${coupon.category.replace(/-/g, ' ')} products only.` }
  return { ok: true }
}

export function computeTotals(lines, { coupon, settings, delivery = 'standard', payment } = {}) {
  const s = settings || { freeShippingThreshold: 799, standardShippingFee: 60, expressShippingFee: 120, codFee: 30 }
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)
  const mrpTotal = lines.reduce((sum, l) => sum + (l.mrp || l.price) * l.qty, 0)
  const itemCount = lines.reduce((n, l) => n + l.qty, 0)

  let discount = 0
  let freeShipFromCoupon = false
  const couponCheck = coupon ? validateCoupon(coupon, lines, subtotal) : null
  if (coupon && couponCheck?.ok) {
    const base = coupon.category ? lines.filter((l) => l.category === coupon.category).reduce((a, l) => a + l.price * l.qty, 0) : subtotal
    if (coupon.type === 'percent') discount = Math.round((base * coupon.value) / 100)
    else if (coupon.type === 'flat') discount = Math.min(coupon.value, base)
    else if (coupon.type === 'shipping') freeShipFromCoupon = true
  }

  let shipping = 0
  if (itemCount > 0) {
    if (delivery === 'express') shipping = s.expressShippingFee
    else shipping = subtotal - discount >= s.freeShippingThreshold || freeShipFromCoupon ? 0 : s.standardShippingFee
  }
  const codFee = payment === 'cod' && itemCount > 0 ? s.codFee : 0
  const total = Math.max(0, subtotal - discount + shipping + codFee)
  const toFreeShipping = Math.max(0, s.freeShippingThreshold - (subtotal - discount))

  return { subtotal, mrpTotal, savings: mrpTotal - subtotal + discount, discount, shipping, codFee, total, itemCount, toFreeShipping, couponValid: couponCheck?.ok ?? false, couponError: couponCheck && !couponCheck.ok ? couponCheck.reason : null }
}

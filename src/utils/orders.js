/** Badge colours per order status (shared by account and admin pages). */
export const statusTone = (s) => ({ delivered: 'bg-sage-soft text-deep', shipped: 'bg-gold-soft text-deep', cancelled: 'bg-terracotta/20 text-terracotta-deep' }[s] || 'bg-cream text-deep')

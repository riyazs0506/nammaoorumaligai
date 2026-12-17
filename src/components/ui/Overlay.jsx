import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useFocusTrap, useLockBody, useMounted } from '../../hooks/useMisc.js'
import { cn } from '../../utils/format.js'

const ease = [0.22, 1, 0.36, 1]

function Portal({ children }) {
  const mounted = useMounted()
  return mounted ? createPortal(children, document.body) : null
}

/** Accessible centred dialog with focus trap, Escape to close and scroll lock. */
export function Modal({ open, onClose, title, children, className, labelledBy, size = 'md' }) {
  useLockBody(open)
  const ref = useFocusTrap(open, onClose)
  const width = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-5xl', xl: 'max-w-6xl' }[size]
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div className="absolute inset-0 bg-deep/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden="true" />
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={labelledBy ? undefined : title}
              aria-labelledby={labelledBy}
              tabIndex={-1}
              className={cn('relative max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] bg-ivory shadow-lift outline-none sm:rounded-[2rem]', width, className)}
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.35, ease }}
              data-lenis-prevent
            >
              <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-cream text-deep transition hover:bg-line" aria-label="Close dialog">
                <X className="h-5 w-5" />
              </button>
              {children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

/** Side drawer (right by default). */
export function Drawer({ open, onClose, title, side = 'right', children, className, footer }) {
  useLockBody(open)
  const ref = useFocusTrap(open, onClose)
  const from = side === 'right' ? '100%' : '-100%'
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80]">
            <motion.div className="absolute inset-0 bg-deep/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} aria-hidden="true" />
            <motion.aside
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              tabIndex={-1}
              className={cn('absolute top-0 flex h-full w-full max-w-[440px] flex-col bg-ivory shadow-lift outline-none', side === 'right' ? 'right-0' : 'left-0', className)}
              initial={{ x: from }}
              animate={{ x: 0 }}
              exit={{ x: from }}
              transition={{ duration: 0.4, ease }}
            >
              <div className="flex items-center justify-between border-b border-line px-6 py-5">
                <h2 className="font-display text-2xl">{title}</h2>
                <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-cream text-deep transition hover:bg-line" aria-label={`Close ${title}`}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto" data-lenis-prevent>{children}</div>
              {footer}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

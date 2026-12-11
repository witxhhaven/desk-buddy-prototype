import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { IconButton } from './Button'

/** `underModals`: leave Escape to a modal open on top (e.g. the delete confirmation over the drawer). */
function useEscape(onClose: () => void, underModals = false) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (underModals && document.querySelector('[role="dialog"][aria-modal]')) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, underModals])
}

/** Centered modal with a scrim, like the Scan settings modal (UT-20). */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  width = 'max-w-[620px]',
}: {
  title: string
  subtitle?: ReactNode
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  width?: string
}) {
  useEscape(onClose)
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/20 p-3 pt-[6vh] sm:p-6 sm:pt-[10vh] animate-fade-in">
      <div
        role="dialog"
        aria-modal
        aria-label={title}
        className={cn('w-full animate-pop-in rounded-2xl bg-white shadow-2xl', width)}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h2 className="text-xl font-semibold">{title}</h2>
            {subtitle && <p className="mt-2 text-[13px] text-ink-500">{subtitle}</p>}
          </div>
          <IconButton label="Close" onClick={onClose}>
            <X className="size-4" />
          </IconButton>
        </div>
        <div className="px-6 py-4">{children}</div>
        {footer && <div className="mx-6 flex justify-end gap-2 border-t border-line py-4">{footer}</div>}
      </div>
    </div>
  )
}

/** Right-hand drawer with a scrim over the main area (task details, UT-06). */
export function Drawer({ onClose, children, width = 'w-[640px]' }: { onClose: () => void; children: ReactNode; width?: string }) {
  useEscape(onClose, true)
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-ink-900/10 animate-fade-in" onClick={onClose} aria-hidden />
      <aside className={cn('relative h-full max-w-full animate-slide-in lg:max-w-[calc(100vw-280px)] overflow-y-auto bg-white shadow-2xl', width)}>
        {children}
      </aside>
    </div>
  )
}

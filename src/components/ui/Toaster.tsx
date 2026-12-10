import { CheckCircle2, Sparkle, X } from 'lucide-react'
import { useToasts } from '../../store/toastStore'

export function Toaster() {
  const { toasts, dismiss } = useToasts()
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex animate-pop-in items-center gap-3 rounded-lg bg-ink-900 py-2.5 pr-2 pl-4 text-sm text-white shadow-xl"
          role="status"
        >
          {t.tone === 'success' && <CheckCircle2 className="size-4 text-green-400" />}
          {t.tone === 'review' && <Sparkle className="size-4 fill-amber-300 text-amber-300" />}
          <span>{t.text}</span>
          {t.action && (
            <button
              type="button"
              className="rounded px-2 py-1 font-medium text-brand-200 hover:bg-white/10"
              onClick={() => {
                t.action?.onClick()
                dismiss(t.id)
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" aria-label="Dismiss" className="rounded p-1 text-white/60 hover:bg-white/10" onClick={() => dismiss(t.id)}>
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}

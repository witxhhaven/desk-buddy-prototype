import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            'h-2 rounded-full transition-all',
            i === current ? 'w-7 bg-brand-600' : i < current ? 'w-2 bg-brand-600' : 'w-2 bg-line',
          )}
        />
      ))}
    </div>
  )
}

/** The centered 600px card used on every onboarding screen (UT-01 → UT-04). */
export function OnboardingCard({
  step,
  totalSteps = 3,
  title,
  description,
  children,
  footer,
  below,
}: {
  step?: number
  totalSteps?: number
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  /** Shown just under the card, e.g. a faint skip link. */
  below?: ReactNode
}) {
  return (
    <div className="flex min-h-full flex-col items-center px-10 pb-10 pt-28">
      <section className="w-full max-w-[600px] animate-pop-in rounded-2xl border border-line bg-white p-8 shadow-sm">
        {step !== undefined && <StepDots total={totalSteps} current={step} />}
        <h1 className={cn('text-2xl font-semibold', step !== undefined && 'mt-6')}>{title}</h1>
        {description && <div className="mt-4 text-sm leading-relaxed text-ink-500">{description}</div>}
        {children && <div className="mt-6">{children}</div>}
        {footer && <div className="mt-6 flex items-center justify-between gap-3">{footer}</div>}
      </section>
      {below && <div className="mt-5 text-center">{below}</div>}
    </div>
  )
}

export function FeatureRow({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-600">{icon}</span>
      <div>
        <div className="text-sm font-medium text-ink-900">{title}</div>
        <div className="mt-0.5 text-xs text-ink-500">{description}</div>
      </div>
    </div>
  )
}

export function InfoCallout({ icon, children, className }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-700', className)}>
      <span className="mt-0.5 shrink-0 text-ink-500">{icon}</span>
      <div>{children}</div>
    </div>
  )
}

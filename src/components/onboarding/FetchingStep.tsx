import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { TIMING, useApp } from '../../store/appStore'
import { now } from '../../lib/time'
import { useArrowKeys } from '../../lib/useArrowKeys'
import type { Source } from '../../types'
import { ProgressBar } from '../ui/Spinner'
import { InfoCallout, OnboardingCard } from './OnboardingCard'

const FOUND_PER_SOURCE: Record<Source['id'], number> = {
  outlook: 5,
  teams: 4,
  slack: 2,
  calendar: 1,
  'meeting-notes': 2,
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** UT-04 · Fetching your tasks (can leave and come back) */
export function FetchingStep({ onSkip }: { onSkip: () => void }) {
  const sources = useApp((s) => s.sources).filter((x) => x.status === 'connected')
  const startedAt = useApp((s) => s.onboarding.fetchStartedAt)
  const pausedAt = useApp((s) => s.onboarding.pausedAt ?? null)
  const speed = useApp((s) => s.speed)
  const togglePause = useApp((s) => s.toggleFetchPause)
  const finishFetch = useApp((s) => s.finishFetch)
  const cancelFetch = useApp((s) => s.cancelFetch)
  useArrowKeys({ onLeft: cancelFetch, onRight: finishFetch })
  const [, force] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => force((n) => n + 1), 200)
    return () => window.clearInterval(id)
  }, [])

  const progress = Math.min(1, (((pausedAt ?? now()) - startedAt) * speed) / TIMING.fetch)

  // Each source gets an equal slice of the bar; the last 15% is dedup.
  const readShare = 0.85 / Math.max(1, sources.length)
  let label = 'Removing duplicates…'
  let found = 0
  for (let i = 0; i < sources.length; i++) {
    const start = i * readShare
    const n = FOUND_PER_SOURCE[sources[i].id]
    if (progress < start + readShare) {
      label = `Reading ${sources[i].shortName}…`
      found += Math.floor(n * Math.max(0, (progress - start) / readShare))
      break
    }
    found += n
  }

  return (
    <OnboardingCard
      title="Fetching your tasks…"
      below={
        <button
          type="button"
          onClick={onSkip}
          className="text-[11px] text-ink-300 underline-offset-2 transition-colors hover:text-ink-500 hover:underline"
        >
          Skip and go to my tasks (prototype only)
        </button>
      }
      description={`Desk Buddy is scanning the last 7 days of ${joinNames(sources.map((s) => s.shortName))} for asks and deadlines.`}
    >
      {/* Prototype control: clicking the bar or the line under it pauses / resumes the scan. */}
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={Boolean(pausedAt)}
        className="block w-full cursor-default rounded-md pt-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span className="sr-only">{pausedAt ? 'Resume scan' : 'Pause scan'}</span>
        <ProgressBar value={progress} />
        <span className="mt-3 block text-[13px] font-medium text-ink-900" aria-live="polite">
          {label} {found} ask{found === 1 ? '' : 's'} found so far
        </span>
      </button>
      <InfoCallout icon={<Info className="size-4" />} className="mt-8 border-none">
        <strong className="font-semibold text-ink-900">You don't need to wait here.</strong> Feel free to leave this page.
        Desk Buddy keeps fetching in the background and will let you know when your tasks are ready.
      </InfoCallout>
    </OnboardingCard>
  )
}

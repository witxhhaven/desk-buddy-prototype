import { useArrowKeys } from '../../lib/useArrowKeys'
import { useState } from 'react'
import { type ScanScheduleId } from '../../data/sources'
import { useApp } from '../../store/appStore'
import { Button } from '../ui/Button'
import { OnboardingCard } from './OnboardingCard'
import { ScheduleOptions } from './ScheduleOptions'

/** How often Desk scans the connected sources. Comes before the instructions step. */
export function ScheduleStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const saved = useApp((s) => s.schedule)
  const setSchedule = useApp((s) => s.setSchedule)
  const [value, setValue] = useState<ScanScheduleId>(saved)

  const next = () => {
    setSchedule(value)
    onNext()
  }
  useArrowKeys({ onLeft: onBack, onRight: next })
  return (
    <OnboardingCard
      step={2}
      totalSteps={4}
      title="How often should Desk check for new tasks?"
      description="Desk scans your sources on this schedule and adds new tasks to your list. You can change it any time in Scan settings."
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onBack}>
            Back
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={next}
          >
            Continue
          </Button>
        </>
      }
    >
      <ScheduleOptions value={value} onChange={setValue} />
    </OnboardingCard>
  )
}

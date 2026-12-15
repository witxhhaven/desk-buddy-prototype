import { useArrowKeys } from '../../lib/useArrowKeys'
import { useState } from 'react'
import { useApp } from '../../store/appStore'
import { Button } from '../ui/Button'
import { InstructionsEditor } from './InstructionsEditor'
import { OnboardingCard } from './OnboardingCard'

/** UT-03 · Instructions for Desk */
export function InstructionsStep({ onBack }: { onBack: () => void }) {
  const saved = useApp((s) => s.instructions)
  const startFetch = useApp((s) => s.startFetch)
  const [value, setValue] = useState(saved)

  const start = () => startFetch(value.trim() || null)
  useArrowKeys({ onLeft: onBack, onRight: start })
  return (
    <OnboardingCard
      step={3}
      totalSteps={4}
      title="Tell Desk what to pick up and what to skip"
      description="Desk follows these instructions every time it scans. Leave this blank to use the defaults, and change them any time in Scan settings. (optional)"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onBack}>
            Back
          </Button>
          <Button variant="primary" size="md" onClick={start}>
            Save and start scan
          </Button>
        </>
      }
    >
      <InstructionsEditor value={value} onChange={setValue} />
    </OnboardingCard>
  )
}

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

  return (
    <OnboardingCard
      step={2}
      title="Tell Desk what to look out for"
      description="Desk follows these instructions every time it scans. You can change them later in Scan settings."
      footer={
        <>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="md" onClick={onBack}>
              Back
            </Button>
            <Button variant="ghost" size="md" className="text-ink-500" onClick={() => startFetch(null)}>
              Skip for now
            </Button>
          </div>
          <Button variant="primary" size="md" onClick={() => startFetch(value.trim())} disabled={!value.trim()}>
            Save and start scan
          </Button>
        </>
      }
    >
      <InstructionsEditor value={value} onChange={setValue} autoFocus />
    </OnboardingCard>
  )
}

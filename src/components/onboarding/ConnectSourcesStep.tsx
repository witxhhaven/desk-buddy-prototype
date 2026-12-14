import { useArrowKeys } from '../../lib/useArrowKeys'
import { useApp } from '../../store/appStore'
import { Button } from '../ui/Button'
import { OnboardingCard } from './OnboardingCard'
import { SourceRow } from './SourceRow'

/** UT-02 · Connect sources */
export function ConnectSourcesStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const sources = useApp((s) => s.sources)
  const connectSource = useApp((s) => s.connectSource)

  useArrowKeys({ onLeft: onBack, onRight: onNext })
  return (
    <OnboardingCard
      step={1}
      totalSteps={4}
      title="Where do your tasks come from?"
      description="Connect the apps you work in so Desk can collate your tasks. You can add or change these later."
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onBack}>
            Back
          </Button>
          <Button variant="primary" size="md" onClick={onNext}>
            Continue
          </Button>
        </>
      }
    >
      <div className="divide-y divide-line rounded-xl border border-line">
        {sources.map((s) => (
          <SourceRow key={s.id} source={s} onConnect={() => connectSource(s.id)} />
        ))}
      </div>
    </OnboardingCard>
  )
}

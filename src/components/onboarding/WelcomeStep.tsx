import { useArrowKeys } from '../../lib/useArrowKeys'
import { ListChecks, PenLine, RefreshCw, ShieldCheck } from 'lucide-react'
import { Button } from '../ui/Button'
import { FeatureRow, InfoCallout, OnboardingCard } from './OnboardingCard'

/** UT-01 · Welcome */
export function WelcomeStep({ onNext }: { onNext: () => void }) {
  useArrowKeys({ onRight: onNext })
  return (
    <OnboardingCard
      step={0}
      totalSteps={4}
      title="Meet Desk Buddy"
      description="Buddy reads your inbox, chats and meetings, turns the asks into a list, and drafts a first cut. You stay in charge."
      footer={
        <>
          <span />
          <Button variant="primary" size="md" onClick={onNext}>
            Get started
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <FeatureRow
          icon={<ListChecks className="size-3.5" />}
          title="Finds tasks for you"
          description="Email, Teams, Slack and meetings, a few times a day"
        />
        <FeatureRow
          icon={<RefreshCw className="size-3.5" />}
          title="Updates tasks for you"
          description="Desk will compile updates from multiple sources on the task for you"
        />
        <FeatureRow
          icon={<PenLine className="size-3.5" />}
          title="Drafts, never sends"
          description="Desk can help you draft for your review before sending out"
        />
      </div>
      <InfoCallout icon={<ShieldCheck className="size-4" />} className="mt-6">
        Works with data up to Confidential (Cloud-Eligible) / Sensitive Normal. Anything marked higher is skipped.
      </InfoCallout>
    </OnboardingCard>
  )
}

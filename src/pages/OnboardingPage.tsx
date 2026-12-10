import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ConnectSourcesStep } from '../components/onboarding/ConnectSourcesStep'
import { FetchingStep } from '../components/onboarding/FetchingStep'
import { InstructionsStep } from '../components/onboarding/InstructionsStep'
import { ScheduleStep } from '../components/onboarding/ScheduleStep'
import { WelcomeStep } from '../components/onboarding/WelcomeStep'
import { openTasks, useApp } from '../store/appStore'
import { toast } from '../store/toastStore'

/** UT-01 → UT-04. The step lives in the store, so fetching continues if the user leaves. */
export function OnboardingPage() {
  const step = useApp((s) => s.onboarding.step)
  const setStep = useApp((s) => s.setOnboardingStep)
  const skipOnboarding = useApp((s) => s.skipOnboarding)
  const navigate = useNavigate()
  const wasFetching = useRef(step === 'fetching')

  useEffect(() => {
    if (step === 'fetching') wasFetching.current = true
    if (step === 'done' && wasFetching.current) {
      const n = openTasks(useApp.getState().tasks).length
      toast({ text: `${n} tasks ready · 1 duplicate merged`, tone: 'success' })
      navigate('/tasks', { replace: true })
    }
  }, [step, navigate])

  const skip = (
    <div className="absolute inset-x-0 bottom-6 text-center">
      <button
        type="button"
        onClick={() => {
          skipOnboarding()
          navigate('/tasks', { replace: true })
        }}
        className="text-xs text-ink-400 underline-offset-2 transition-colors hover:text-ink-700 hover:underline"
      >
        Skip setup and go to my tasks
      </button>
    </div>
  )
  const withSkip = (content: ReactNode) => (
    <div className="relative min-h-full">
      {content}
      {skip}
    </div>
  )

  switch (step) {
    case 'welcome':
      return withSkip(<WelcomeStep onNext={() => setStep('sources')} />)
    case 'sources':
      return withSkip(<ConnectSourcesStep onBack={() => setStep('welcome')} onNext={() => setStep('schedule')} />)
    case 'schedule':
      return withSkip(<ScheduleStep onBack={() => setStep('sources')} onNext={() => setStep('instructions')} />)
    case 'instructions':
      return withSkip(<InstructionsStep onBack={() => setStep('schedule')} />)
    case 'fetching':
      return (
        <FetchingStep
          onSkip={() => {
            skipOnboarding()
            navigate('/tasks', { replace: true })
          }}
        />
      )
    default:
      return <Navigate to="/tasks" replace />
  }
}

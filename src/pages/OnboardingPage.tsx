import { useEffect, useRef } from 'react'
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

  switch (step) {
    case 'welcome':
      return <WelcomeStep onNext={() => setStep('sources')} />
    case 'sources':
      return <ConnectSourcesStep onBack={() => setStep('welcome')} onNext={() => setStep('schedule')} />
    case 'schedule':
      return <ScheduleStep onBack={() => setStep('sources')} onNext={() => setStep('instructions')} />
    case 'instructions':
      return <InstructionsStep onBack={() => setStep('schedule')} />
    case 'fetching':
      return <FetchingStep />
    default:
      return <Navigate to="/tasks" replace />
  }
}

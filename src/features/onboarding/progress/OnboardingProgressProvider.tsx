import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthUser } from '@/features/auth/model/types'
import { toApiError } from '@/lib/api/errors'
import { getProgress, type ProgressResponse } from '../api/onboardingApi'
import { ONBOARDING_STEPS, type OnboardingStepId } from '../config/steps'
import { OnboardingProgressContext, type OnboardingProgress, type SessionState } from './OnboardingProgressContext'

// The server is the source of truth; session storage only avoids a flash of an
// empty stepper while GET /onboarding/progress is in flight.
const STORAGE_KEY = 'helix.onboarding.completed'
const VALID_IDS = new Set<string>(ONBOARDING_STEPS.map((step) => step.id))

function toStepIds(values: unknown): Set<OnboardingStepId> {
  if (!Array.isArray(values)) return new Set()
  return new Set(values.filter((id): id is OnboardingStepId => typeof id === 'string' && VALID_IDS.has(id)))
}

function readCached(): Set<OnboardingStepId> {
  try {
    return toStepIds(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]'))
  } catch {
    return new Set()
  }
}

export function OnboardingProgressProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>('checking')
  const [guest, setGuest] = useState<AuthUser | null>(null)
  const [completed, setCompleted] = useState(readCached)
  const [stepProgress, setProgressMap] = useState<OnboardingProgress['stepProgress']>({})

  const applyServerProgress = useCallback((response: ProgressResponse) => {
    setGuest(response.user)
    setSession('signed-in')
    setCompleted(toStepIds(response.onboarding.completedSteps))
  }, [])

  // Load the real progress once; a 401 simply means "not signed in yet".
  useEffect(() => {
    let active = true
    getProgress()
      .then((response) => active && applyServerProgress(response))
      .catch((err: unknown) => {
        if (!active) return
        setSession('signed-out')
        // Only a definite 401 clears the cache; network trouble keeps it.
        if (toApiError(err).status === 401) setCompleted(new Set())
      })
    return () => {
      active = false
    }
  }, [applyServerProgress])

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]))
  }, [completed])

  const markComplete = useCallback((id: OnboardingStepId) => {
    setCompleted((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [])

  const setStepProgress = useCallback((id: OnboardingStepId, value: number) => {
    setProgressMap((prev) => (prev[id] === value ? prev : { ...prev, [id]: value }))
  }, [])

  const value = useMemo(
    () => ({ session, guest, completed, markComplete, applyServerProgress, stepProgress, setStepProgress }),
    [session, guest, completed, markComplete, applyServerProgress, stepProgress, setStepProgress],
  )

  return <OnboardingProgressContext value={value}>{children}</OnboardingProgressContext>
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { getNextStep } from '../../../config/steps'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { submitConsents } from '../api/consentApi'
import type { ConsentSet, NotificationChannel, NotificationPreferences } from '../model/types'

function describeConsentError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code === 'CONSENT_VERSION_OUTDATED') {
    return 'Our consent wording has just been updated. Please refresh the page and review it again.'
  }
  if (error.code === 'REQUIRED_CONSENT_MISSING') return 'Please confirm every required item before continuing.'
  return 'Something went wrong while saving your consent. Please try again.'
}

/**
 * G05: tick consents, set channels, save. Starts from the guest's OWN previous
 * choices for this version; nothing is ever ticked by default (BR-15).
 */
export function useConsentForm(set: ConsentSet) {
  const navigate = useNavigate()
  const { applyServerProgress, setStepProgress } = useOnboardingProgress()
  const [accepted, setAccepted] = useState<ReadonlySet<string>>(() => new Set(set.accepted))
  const [preferences, setPreferences] = useState<NotificationPreferences>(set.notificationPreferences)

  const required = useMemo(() => set.consents.filter((c) => c.required), [set.consents])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requiredDone = required.filter((c) => accepted.has(c.key)).length
  const requiredTotal = required.length
  const ready = requiredDone === requiredTotal

  // Reflect saved choices in the stepper as soon as the form opens.
  const initialFill = (set.accepted.filter((key) => required.some((c) => c.key === key)).length / required.length) * 0.9
  useEffect(() => {
    setStepProgress('consent', initialFill)
  }, [initialFill, setStepProgress])

  const toggle = useCallback(
    (key: string, checked: boolean) => {
      const next = new Set(accepted)
      if (checked) next.add(key)
      else next.delete(key)
      setAccepted(next)
      setError(null)
      // The stepper's gold connector follows the required items ticked so far;
      // it only completes once the server has saved them.
      const done = required.filter((c) => next.has(c.key)).length
      setStepProgress('consent', (done / required.length) * 0.9)
    },
    [accepted, required, setStepProgress],
  )

  const setPreference = useCallback((channel: NotificationChannel, enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, [channel]: enabled }))
  }, [])

  const submit = useCallback(async () => {
    if (!ready) return
    setSubmitting(true)
    setError(null)
    try {
      applyServerProgress(
        await submitConsents({ version: set.version, accepted: [...accepted], notificationPreferences: preferences }),
      )
      setStepProgress('consent', 1)
      const next = getNextStep('consent')
      if (next) navigate(next.path)
    } catch (err) {
      setError(describeConsentError(toApiError(err)))
      setSubmitting(false)
    }
  }, [accepted, applyServerProgress, navigate, preferences, ready, set.version, setStepProgress])

  return { accepted, toggle, preferences, setPreference, requiredDone, requiredTotal, ready, submit, submitting, error }
}

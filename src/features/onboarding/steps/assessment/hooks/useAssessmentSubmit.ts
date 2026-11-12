import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { submitAssessment } from '../api/assessmentApi'
import { pruneHiddenAnswers } from '../model/evaluate'
import { useAssessment } from './useAssessment'

function describeSubmitError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Your answers are saved; please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to submit.'
  if (error.code === 'ASSESSMENT_INCOMPLETE')
    return 'Some required answers are still missing. Please complete them first.'
  if (error.code === 'TEMPLATE_OUTDATED')
    return 'The assessment has just been updated. Please refresh the page to continue.'
  if (error.code === 'ASSESSMENT_SUBMITTED') return 'Your assessment has already been submitted.'
  return 'Something went wrong while submitting. Your answers are saved; please try again.'
}

/** G06-E: submit the whole assessment, then move the onboarding on (G06-F). */
export function useAssessmentSubmit() {
  const navigate = useNavigate()
  const { applyServerProgress, setStepProgress } = useOnboardingProgress()
  const { template, answers, markSubmitted } = useAssessment()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = useCallback(async () => {
    setSubmitting(true)
    setError(null)
    try {
      const progress = await submitAssessment({
        templateVersion: template.version,
        answers: pruneHiddenAnswers(template.sections, answers),
        confirmed: true,
      })
      markSubmitted()
      applyServerProgress(progress)
      setStepProgress('assessment', 1)
      navigate(ROUTES.onboarding.assessmentSubmitted, { replace: true })
    } catch (err) {
      const apiError = toApiError(err)
      if (apiError.code === 'ASSESSMENT_SUBMITTED') {
        markSubmitted()
        navigate(ROUTES.onboarding.assessmentSubmitted, { replace: true })
        return
      }
      setError(describeSubmitError(apiError))
      setSubmitting(false)
    }
  }, [answers, applyServerProgress, markSubmitted, navigate, setStepProgress, template])

  return { submit, submitting, error }
}

import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toApiError } from '@/lib/api/errors'
import { getNextStep } from '../../../config/steps'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { resendCode, signUp, verifyContact } from '../api/registrationApi'
import type { AccountFormValues } from '../model/accountSchema'
import { findCountry } from '../model/countries'
import { describeSignUpError, describeVerifyError, type SignUpFailure } from '../model/errorMessages'
import type { ContactChannel, SignUpRequest, VerificationTargets } from '../model/types'

export type RegistrationPhase = 'details' | 'verify'

/** Progress shown on the stepper connector for each phase of the account step. */
const PHASE_PROGRESS: Record<RegistrationPhase, number> = { details: 0, verify: 0.5 }

function toSignUpRequest(values: AccountFormValues): SignUpRequest {
  const dialCode = findCountry(values.phoneCountry)?.dialCode ?? ''
  return {
    fullName: values.fullName,
    email: values.email.toLowerCase(),
    phone: `${dialCode}${values.phoneNumber}`,
    dateOfBirth: values.dateOfBirth,
    countryOfResidence: values.country,
    password: values.password,
    eligibility: {
      isAdult: values.isAdult,
      isResident: values.isResident,
      canReceiveMedication: values.canReceiveMedication,
    },
  }
}

/**
 * Drives step 1: details → sign-up → (email + SMS verification) → next step.
 * The server decides whether verification is needed: `verification: null`
 * means the account is ready and the guest moves straight on.
 */
export function useAccountRegistration() {
  const navigate = useNavigate()
  const { markComplete, applyServerProgress, setStepProgress } = useOnboardingProgress()
  const [phase, setPhaseState] = useState<RegistrationPhase>('details')
  const [details, setDetails] = useState<AccountFormValues | null>(null)
  const [targets, setTargets] = useState<VerificationTargets | null>(null)

  const setPhase = useCallback(
    (next: RegistrationPhase) => {
      setPhaseState(next)
      setStepProgress('account', PHASE_PROGRESS[next])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setStepProgress],
  )

  const completeStep = useCallback(() => {
    markComplete('account')
    setStepProgress('account', 1)
    const next = getNextStep('account')
    if (next) navigate(next.path)
  }, [markComplete, navigate, setStepProgress])

  const submitDetails = useCallback(
    async (values: AccountFormValues): Promise<SignUpFailure | null> => {
      try {
        const { verification, user, onboarding } = await signUp(toSignUpRequest(values))
        setDetails(values)
        if (!verification) {
          applyServerProgress({ user, onboarding })
          completeStep()
          return null
        }
        setTargets(verification)
        setPhase('verify')
        return null
      } catch (err) {
        return describeSignUpError(toApiError(err))
      }
    },
    [applyServerProgress, completeStep, setPhase],
  )

  const verify = useCallback(
    async (emailCode: string, phoneCode: string): Promise<string | null> => {
      try {
        await verifyContact({ emailCode, phoneCode })
        completeStep()
        return null
      } catch (err) {
        return describeVerifyError(toApiError(err))
      }
    },
    [completeStep],
  )

  const resend = useCallback(async (channel: ContactChannel): Promise<number> => {
    const { resendAvailableIn } = await resendCode(channel)
    return resendAvailableIn
  }, [])

  const editDetails = useCallback(() => setPhase('details'), [setPhase])

  return { phase, details, targets, submitDetails, verify, resend, editDetails }
}

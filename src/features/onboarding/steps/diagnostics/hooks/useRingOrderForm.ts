import { useCallback, useEffect, useState } from 'react'
import { useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { ApiError, toApiError } from '@/lib/api/errors'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { COUNTRY_OPTIONS } from '../../account/model/countries'
import { saveRingOrder } from '../api/ringApi'
import { getNextDiagnosticStep } from '../config/subSteps'
import { SERVER_ADDRESS_FIELDS } from '../model/addressForm'
import { initialRingValues, ringOrderSchema, toSaveRingRequest, type RingOrderFormValues } from '../model/ringSchema'
import type { RingOrder, RingSetup } from '../model/types'

/** Share of the Diagnostics step done once the ring is saved (2 of 3 sub-steps). */
const RING_SHARE = 2 / 3

const DELIVERY_COUNTRIES = COUNTRY_OPTIONS.map((option) => option.value)

const SERVER_FIELDS: Record<string, FieldPath<RingOrderFormValues>> = {
  ...SERVER_ADDRESS_FIELDS,
  size: 'sizeChoice',
}

function describeSaveError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code === 'RING_ALREADY_ORDERED') return error.message
  return 'Something went wrong while saving your ring order. Please try again.'
}

/** G09: ring size (or sizing kit) and delivery address, saved as a draft order. */
export function useRingOrderForm(setup: RingSetup) {
  const navigate = useNavigate()
  const { setStepProgress } = useOnboardingProgress()
  const [saved, setSaved] = useState<RingOrder | null>(setup.order)
  const [formError, setFormError] = useState<string | null>(null)
  const locked = Boolean(saved && saved.status !== 'draft')
  const usingBloodTestAddress = !setup.order && Boolean(setup.defaults.address)

  const form = useForm<RingOrderFormValues>({
    resolver: zodResolver(ringOrderSchema),
    defaultValues: initialRingValues(setup, DELIVERY_COUNTRIES),
    mode: 'onTouched',
  })
  const { handleSubmit, setError } = form

  useEffect(() => {
    if (setup.order) setStepProgress('diagnostics', RING_SHARE)
  }, [setup.order, setStepProgress])

  const submit = useCallback(
    () =>
      handleSubmit(async (values) => {
        setFormError(null)
        try {
          setSaved(await saveRingOrder(toSaveRingRequest(values)))
          setStepProgress('diagnostics', RING_SHARE)
          const next = getNextDiagnosticStep('ring')
          if (next) navigate(next.path)
        } catch (err) {
          const error = toApiError(err)
          const field = error.field && SERVER_FIELDS[error.field]
          if (field) setError(field, { message: error.message }, { shouldFocus: true })
          else setFormError(describeSaveError(error))
        }
      })(),
    [handleSubmit, navigate, setError, setStepProgress],
  )

  return { form, submit, saved, locked, formError, usingBloodTestAddress }
}

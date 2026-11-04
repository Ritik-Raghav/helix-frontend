import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { ApiError, toApiError } from '@/lib/api/errors'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { saveBloodTestRequest } from '../api/bloodTestApi'
import { getNextDiagnosticStep } from '../config/subSteps'
import {
  collectionSchema,
  initialCollectionValues,
  toSaveRequest,
  type CollectionFormValues,
} from '../model/collectionSchema'
import type { BloodTestRequest, BloodTestSetup } from '../model/types'

/** Share of the Diagnostics step done once the blood test is saved (1 of 4 sub-steps). */
const BLOOD_TEST_SHARE = 0.25

const SERVER_FIELDS: Record<string, FieldPath<CollectionFormValues>> = {
  'address.line1': 'line1',
  'address.line2': 'line2',
  'address.city': 'city',
  'address.region': 'region',
  'address.postcode': 'postcode',
  'address.countryCode': 'countryCode',
  'address.accessNotes': 'accessNotes',
  preferredWindow: 'preferredFrom',
  'preferredWindow.from': 'preferredFrom',
  'preferredWindow.to': 'preferredTo',
  preferredTimeSlot: 'preferredTimeSlot',
}

function describeSaveError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIX. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code === 'BLOOD_TEST_ALREADY_REQUESTED' || error.code === 'LAB_UNAVAILABLE') return error.message
  return 'Something went wrong while saving your blood test details. Please try again.'
}

/** G07: collection address (and visit preferences for home visits), saved as a draft request. */
export function useBloodTestForm({ test, request, defaults }: BloodTestSetup) {
  const navigate = useNavigate()
  const { setStepProgress } = useOnboardingProgress()
  const [saved, setSaved] = useState<BloodTestRequest | null>(request)
  const [formError, setFormError] = useState<string | null>(null)
  const locked = Boolean(saved && saved.status !== 'draft')

  const schema = useMemo(() => collectionSchema(test.collection), [test.collection])
  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialCollectionValues(request, defaults.countryCode, test.countries),
    mode: 'onTouched',
  })
  const { handleSubmit, setError } = form

  useEffect(() => {
    if (request) setStepProgress('diagnostics', BLOOD_TEST_SHARE)
  }, [request, setStepProgress])

  const submit = useCallback(
    () =>
      handleSubmit(async (values) => {
        setFormError(null)
        try {
          setSaved(await saveBloodTestRequest(toSaveRequest(values, test.collection)))
          setStepProgress('diagnostics', BLOOD_TEST_SHARE)
          const next = getNextDiagnosticStep('blood-test')
          if (next) navigate(next.path)
        } catch (err) {
          const error = toApiError(err)
          const field = error.field && SERVER_FIELDS[error.field]
          if (field) setError(field, { message: error.message }, { shouldFocus: true })
          else setFormError(describeSaveError(error))
        }
      })(),
    [handleSubmit, navigate, setError, setStepProgress, test.collection],
  )

  return { form, submit, saved, locked, formError }
}

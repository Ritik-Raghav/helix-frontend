import { useState } from 'react'
import { Controller, useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { COUNTRY_OPTIONS, DEFAULT_COUNTRY } from '@/features/onboarding/steps/account/model/countries'
import { AddressFields, AddressNotesField } from '@/features/onboarding/steps/diagnostics/components/AddressFields/AddressFields'
import {
  addressFormShape,
  initialAddressValues,
  SERVER_ADDRESS_FIELDS,
  toAddressPayload,
  type AddressFormValues,
} from '@/features/onboarding/steps/diagnostics/model/addressForm'
import { toApiError } from '@/lib/api/errors'
import { changeRingAddress } from '../../api/ordersApi'
import type { RingTracking } from '../../model/types'
import styles from './RingAddressEditor.module.css'

const schema = z.object(addressFormShape)
const COUNTRIES = COUNTRY_OPTIONS.map((option) => option.value)

interface RingAddressEditorProps {
  tracking: RingTracking
  onSaved: (tracking: RingTracking) => void
  onCancel: () => void
  /** The ring was dispatched meanwhile: the page reloads the order and explains. */
  onDispatched: (message: string) => void
}

/** G19 "Change address": the same address fields as the ring setup, saved straight to the order. */
export function RingAddressEditor({ tracking, onSaved, onCancel, onDispatched }: RingAddressEditorProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialAddressValues(tracking.order.address, DEFAULT_COUNTRY, COUNTRIES),
    mode: 'onTouched',
  })
  const {
    control,
    register,
    setError,
    formState: { errors, isSubmitting },
  } = form

  const submit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      onSaved(await changeRingAddress(tracking.order.id, toAddressPayload(values)))
    } catch (err) {
      const apiError = toApiError(err)
      if (apiError.code === 'RING_ALREADY_DISPATCHED') return onDispatched(apiError.message)
      const field = apiError.field ? SERVER_ADDRESS_FIELDS[apiError.field] : undefined
      if (field) setError(field as FieldPath<AddressFormValues>, { message: apiError.message }, { shouldFocus: true })
      else
        setFormError(
          apiError.kind === 'http' && apiError.status === 409
            ? apiError.message
            : apiError.kind === 'network' || apiError.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection and try again."
              : "We couldn't save the address. Please check it and try again.",
        )
    }
  })

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)} noValidate>
      <AddressFields
        fields={{
          line1: register('line1'),
          line2: register('line2'),
          city: register('city'),
          region: register('region'),
          postcode: register('postcode'),
          countryCode: register('countryCode'),
        }}
        errors={{
          line1: errors.line1?.message,
          line2: errors.line2?.message,
          city: errors.city?.message,
          region: errors.region?.message,
          postcode: errors.postcode?.message,
          countryCode: errors.countryCode?.message,
        }}
        countryOptions={COUNTRY_OPTIONS}
        notes={
          <Controller
            control={control}
            name="accessNotes"
            render={({ field }) => (
              <AddressNotesField
                label="Delivery notes"
                placeholder="e.g. Leave with the concierge on the ground floor"
                value={field.value}
                onChange={field.onChange}
                error={errors.accessNotes?.message}
              />
            )}
          />
        }
      />
      <Collapse show={Boolean(formError)}>
        <Alert tone="error">{formError}</Alert>
      </Collapse>
      <div className={styles.buttons}>
        <Button type="submit" size="sm" loading={isSubmitting}>
          Save address
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

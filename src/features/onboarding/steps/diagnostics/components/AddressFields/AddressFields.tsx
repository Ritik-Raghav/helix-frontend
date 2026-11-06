import { useId, type ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Field } from '@/components/ui/Field/Field'
import { Select, type SelectOption } from '@/components/ui/Select/Select'
import { TextField } from '@/components/ui/TextField/TextField'
import { LongTextInput } from '../../../assessment/components/LongTextInput/LongTextInput'
import { ACCESS_NOTES_MAX, type AddressFieldName, type AddressFormValues } from '../../model/addressForm'
import styles from './AddressFields.module.css'

interface AddressFieldsProps {
  fields: Record<AddressFieldName, UseFormRegisterReturn>
  errors: Partial<Record<keyof AddressFormValues, string>>
  countryOptions: readonly SelectOption[]
  /** The notes control, usually an `AddressNotesField` inside a react-hook-form `Controller`. */
  notes: ReactNode
}

/** Postal address grid shared by the diagnostics forms: one column on phones, pairs from 480px. */
export function AddressFields({ fields, errors, countryOptions, notes }: AddressFieldsProps) {
  return (
    <div className={styles.fields}>
      <TextField
        label="Address line 1"
        autoComplete="address-line1"
        className={styles.full}
        error={errors.line1}
        {...fields.line1}
      />
      <TextField
        label="Address line 2"
        autoComplete="address-line2"
        placeholder="Optional"
        className={styles.full}
        error={errors.line2}
        {...fields.line2}
      />
      <TextField label="Town or city" autoComplete="address-level2" error={errors.city} {...fields.city} />
      <TextField
        label="County"
        autoComplete="address-level1"
        placeholder="Optional"
        error={errors.region}
        {...fields.region}
      />
      <TextField
        label="Postcode"
        autoComplete="postal-code"
        autoCapitalize="characters"
        spellCheck={false}
        className={styles.full}
        error={errors.postcode}
        {...fields.postcode}
      />
      <Select
        label="Country"
        autoComplete="country"
        options={countryOptions}
        className={styles.full}
        error={errors.countryCode}
        {...fields.countryCode}
      />
      <div className={styles.full}>{notes}</div>
    </div>
  )
}

interface AddressNotesFieldProps {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  error?: string
}

/** Optional delivery or access notes, with a character counter. */
export function AddressNotesField({ label, placeholder, value, onChange, error }: AddressNotesFieldProps) {
  const id = useId()
  return (
    <Field
      label={label}
      htmlFor={id}
      labelAction={<span className={styles.optional}>Optional</span>}
      error={error}
      messageId={`${id}-message`}
    >
      <LongTextInput
        id={id}
        value={value}
        onChange={onChange}
        maxLength={ACCESS_NOTES_MAX}
        placeholder={placeholder}
        invalid={Boolean(error)}
      />
    </Field>
  )
}

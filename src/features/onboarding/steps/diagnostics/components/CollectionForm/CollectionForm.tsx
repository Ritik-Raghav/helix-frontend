import { useId } from 'react'
import { motion } from 'motion/react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { Lock, MapPin, PackageCheck } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Field } from '@/components/ui/Field/Field'
import { Select } from '@/components/ui/Select/Select'
import { TextField } from '@/components/ui/TextField/TextField'
import { stagger } from '@/lib/motion'
import { findCountry } from '../../../account/model/countries'
import { LongTextInput } from '../../../assessment/components/LongTextInput/LongTextInput'
import { ACCESS_NOTES_MAX, type CollectionFormValues } from '../../model/collectionSchema'
import { COLLECTION_COPY } from '../../model/content'
import type { BloodTestPanel } from '../../model/types'
import { VisitPreferences } from '../VisitPreferences/VisitPreferences'
import styles from './CollectionForm.module.css'

interface CollectionFormProps {
  form: UseFormReturn<CollectionFormValues>
  test: BloodTestPanel
  /** The guest lives somewhere the kit can't be sent. */
  outsideCoverage: boolean
}

/** Address (and home-visit preferences) for the kit: the right-hand panel on G07. */
export function CollectionForm({ form, test, outsideCoverage }: CollectionFormProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form
  const copy = COLLECTION_COPY[test.collection]
  const notesId = useId()
  const countryOptions = test.countries.map((code) => ({ value: code, label: findCountry(code)?.name ?? code }))

  return (
    <motion.section className={styles.card} variants={stagger(0.05, 0.15)} aria-labelledby="collection-title">
      <Reveal className={styles.header}>
        <span className={styles.headerIcon} aria-hidden>
          <MapPin size={17} strokeWidth={1.6} />
        </span>
        <div className={styles.heading}>
          <h2 id="collection-title" className={styles.title}>
            {copy.addressTitle}
          </h2>
          <p className={styles.hint}>{copy.addressHint}</p>
        </div>
        <span className={styles.encrypted}>
          <Lock size={11} strokeWidth={2} aria-hidden />
          Private
        </span>
      </Reveal>

      {outsideCoverage && (
        <Reveal>
          <Alert tone="info">
            Home blood test kits are currently sent to addresses in the United Kingdom only. If you live elsewhere,
            please contact the Concierge Desk and we will arrange your blood test with you.
          </Alert>
        </Reveal>
      )}

      <Reveal className={styles.fields}>
        <TextField
          label="Address line 1"
          autoComplete="address-line1"
          className={styles.full}
          error={errors.line1?.message}
          {...register('line1')}
        />
        <TextField
          label="Address line 2"
          autoComplete="address-line2"
          placeholder="Optional"
          className={styles.full}
          error={errors.line2?.message}
          {...register('line2')}
        />
        <TextField
          label="Town or city"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <TextField
          label="County"
          autoComplete="address-level1"
          placeholder="Optional"
          error={errors.region?.message}
          {...register('region')}
        />
        <TextField
          label="Postcode"
          autoComplete="postal-code"
          autoCapitalize="characters"
          spellCheck={false}
          className={styles.full}
          error={errors.postcode?.message}
          {...register('postcode')}
        />
        <Select
          label="Country"
          autoComplete="country"
          options={countryOptions}
          className={styles.full}
          error={errors.countryCode?.message}
          {...register('countryCode')}
        />
        <Field
          label={copy.notesLabel}
          htmlFor={notesId}
          labelAction={<span className={styles.optional}>Optional</span>}
          error={errors.accessNotes?.message}
          messageId={`${notesId}-message`}
          className={styles.full}
        >
          <Controller
            control={control}
            name="accessNotes"
            render={({ field }) => (
              <LongTextInput
                id={notesId}
                value={field.value}
                onChange={field.onChange}
                maxLength={ACCESS_NOTES_MAX}
                placeholder={copy.notesPlaceholder}
                invalid={Boolean(errors.accessNotes)}
              />
            )}
          />
        </Field>
      </Reveal>

      {test.collection === 'home_visit' && (
        <Reveal>
          <VisitPreferences form={form} />
        </Reveal>
      )}

      <Reveal className={styles.note} role="note">
        <PackageCheck size={18} strokeWidth={1.6} className={styles.noteIcon} aria-hidden />
        <div>
          <p className={styles.noteTitle}>Nothing is sent yet</p>
          <p className={styles.noteText}>
            The laboratory dispatches your kit once your registration is complete. You can follow every step from your
            HELIX account.
          </p>
        </div>
      </Reveal>
    </motion.section>
  )
}

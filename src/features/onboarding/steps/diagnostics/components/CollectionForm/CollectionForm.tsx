import { Controller, type UseFormReturn } from 'react-hook-form'
import { MapPin } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { findCountry } from '../../../account/model/countries'
import type { CollectionFormValues } from '../../model/collectionSchema'
import { COLLECTION_COPY } from '../../model/content'
import type { BloodTestPanel } from '../../model/types'
import { AddressFields, AddressNotesField } from '../AddressFields/AddressFields'
import { AsidePanel, DispatchNote } from '../AsidePanel/AsidePanel'
import { VisitPreferences } from '../VisitPreferences/VisitPreferences'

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
  const countryOptions = test.countries.map((code) => ({ value: code, label: findCountry(code)?.name ?? code }))

  return (
    <AsidePanel id="collection-title" icon={MapPin} title={copy.addressTitle} hint={copy.addressHint}>
      {outsideCoverage && (
        <Reveal>
          <Alert tone="info">
            Home blood test kits are currently sent to addresses in the United Kingdom only. If you live elsewhere,
            please contact the Concierge Desk and we will arrange your blood test with you.
          </Alert>
        </Reveal>
      )}

      <Reveal>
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
          countryOptions={countryOptions}
          notes={
            <Controller
              control={control}
              name="accessNotes"
              render={({ field }) => (
                <AddressNotesField
                  label={copy.notesLabel}
                  placeholder={copy.notesPlaceholder}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.accessNotes?.message}
                />
              )}
            />
          }
        />
      </Reveal>

      {test.collection === 'home_visit' && (
        <Reveal>
          <VisitPreferences form={form} />
        </Reveal>
      )}

      <DispatchNote>
        The laboratory dispatches your kit once your registration is complete. You can follow every step from your
        HELIXA account.
      </DispatchNote>
    </AsidePanel>
  )
}

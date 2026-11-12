import { Controller, type UseFormReturn } from 'react-hook-form'
import { Gem } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { COUNTRY_OPTIONS } from '../../../account/model/countries'
import type { RingOrderFormValues } from '../../model/ringSchema'
import { AddressFields, AddressNotesField } from '../AddressFields/AddressFields'
import { AsidePanel, DispatchNote } from '../AsidePanel/AsidePanel'
import { SizeSelector } from '../SizeSelector/SizeSelector'
import styles from './RingOrderPanel.module.css'

interface RingOrderPanelProps {
  form: UseFormReturn<RingOrderFormValues>
  sizes: readonly number[]
  /** The address was prefilled from the blood test request. */
  usingBloodTestAddress: boolean
}

/** Size (or sizing kit) and delivery address: the right-hand panel on G09. */
export function RingOrderPanel({ form, sizes, usingBloodTestAddress }: RingOrderPanelProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form

  return (
    <AsidePanel id="ring-order-title" icon={Gem} title="Your ring" hint="Choose your size and where we should send it.">
      <Reveal className={styles.section}>
        <h3 id="ring-size-label" className={styles.sectionTitle}>
          Ring size
        </h3>
        <Controller
          control={control}
          name="sizeChoice"
          render={({ field }) => (
            <SizeSelector
              sizes={sizes}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              labelledBy="ring-size-label"
              describedBy={errors.sizeChoice ? 'ring-size-error' : undefined}
              invalid={Boolean(errors.sizeChoice)}
            />
          )}
        />
        <Collapse show={Boolean(errors.sizeChoice)}>
          <p id="ring-size-error" className={styles.error} role="alert">
            {errors.sizeChoice?.message}
          </p>
        </Collapse>
      </Reveal>

      <Reveal className={styles.section}>
        <div>
          <h3 className={styles.sectionTitle}>Delivery address</h3>
          {usingBloodTestAddress && (
            <p className={styles.hint}>We've used your blood test address. Change it if your ring should go elsewhere.</p>
          )}
        </div>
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
      </Reveal>

      <DispatchNote>
        The HELIXA team dispatches your ring once your registration is complete. You can follow its delivery from your
        HELIXA account.
      </DispatchNote>
    </AsidePanel>
  )
}

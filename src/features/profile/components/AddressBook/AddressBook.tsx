import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Home, MapPin, Pencil, Plus, Truck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { COUNTRY_OPTIONS, DEFAULT_COUNTRY } from '@/features/onboarding/steps/account/model/countries'
import { AddressFields, AddressNotesField } from '@/features/onboarding/steps/diagnostics/components/AddressFields/AddressFields'
import {
  addressFormShape,
  initialAddressValues,
  toAddressPayload,
  type AddressFormValues,
} from '@/features/onboarding/steps/diagnostics/model/addressForm'
import { removeAddress, saveAddress } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { countryName } from '../../model/format'
import type { AddressKind, Profile, SavedAddress } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './AddressBook.module.css'

const schema = z.object(addressFormShape)
const COUNTRIES = COUNTRY_OPTIONS.map((option) => option.value)

const KINDS: Record<AddressKind, { title: string; icon: typeof Home; empty: string; notes: string; placeholder: string }> = {
  home: {
    title: 'Home address',
    icon: Home,
    empty: 'Add the address where you live. It is used for home visits, such as your blood-test collection.',
    notes: 'Access notes',
    placeholder: 'e.g. Ring the buzzer for flat 3, lift to the second floor',
  },
  delivery: {
    title: 'Delivery address',
    icon: Truck,
    empty: 'Add where kits, your ring and any medication should be delivered, if this is not your home.',
    notes: 'Delivery notes',
    placeholder: 'e.g. Leave with the concierge on the ground floor',
  },
}

interface AddressCardProps {
  kind: AddressKind
  address: SavedAddress | null
  onSaved: (profile: Profile) => void
}

function AddressCard({ kind, address, onSaved }: AddressCardProps) {
  const copy = KINDS[kind]
  const [editing, setEditing] = useState(false)
  const [busyRemove, setBusyRemove] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(schema),
    values: initialAddressValues(address, DEFAULT_COUNTRY, COUNTRIES),
    mode: 'onTouched',
  })
  const {
    control,
    register,
    formState: { errors, isSubmitting },
  } = form

  const submit = form.handleSubmit(async (values) => {
    setError(null)
    try {
      onSaved(await saveAddress(kind, toAddressPayload(values)))
      setEditing(false)
    } catch (err) {
      setError(messageFor(err, "We couldn't save the address. Please check it and try again."))
    }
  })

  const remove = async () => {
    setBusyRemove(true)
    setError(null)
    try {
      onSaved(await removeAddress(kind))
      setConfirmingRemove(false)
    } catch (err) {
      setError(messageFor(err, "We couldn't remove the address. Please try again."))
    } finally {
      setBusyRemove(false)
    }
  }

  const Icon = copy.icon
  return (
    <article className={styles.card} data-editing={editing || undefined} aria-labelledby={`${kind}-address-title`}>
      <header className={styles.head}>
        <Icon size={16} strokeWidth={1.6} className={styles.icon} aria-hidden />
        <h3 id={`${kind}-address-title`} className={styles.title}>
          {copy.title}
        </h3>
      </header>

      <Collapse show={!editing}>
        {address ? (
          <div className={styles.view}>
            <address className={styles.address}>
              {[address.line1, address.line2, address.city, address.region, address.postcode, countryName(address.countryCode)]
                .filter(Boolean)
                .map((line, index) => (
                  <span key={index}>{line}</span>
                ))}
            </address>
            {address.accessNotes && <p className={styles.notes}>{address.accessNotes}</p>}
            <Collapse show={!confirmingRemove}>
              <div className={shared.actions}>
                <Button
                  variant="ghost"
                  size="sm"
                  iconStart={<Pencil size={14} aria-hidden />}
                  onClick={() => {
                    setError(null)
                    setEditing(true)
                  }}
                >
                  Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmingRemove(true)}>
                  Remove
                </Button>
              </div>
            </Collapse>
            <Collapse show={confirmingRemove}>
              <div className={styles.confirm} role="group" aria-label={`Remove your ${kind} address?`}>
                <p className={shared.text}>
                  Remove your {kind} address? Orders already on their way keep it; new ones will ask for an address.
                </p>
                <div className={shared.actions}>
                  <Button variant="secondary" size="sm" loading={busyRemove} onClick={() => void remove()}>
                    Yes, remove
                  </Button>
                  <Button variant="ghost" size="sm" disabled={busyRemove} onClick={() => setConfirmingRemove(false)}>
                    Keep it
                  </Button>
                </div>
              </div>
            </Collapse>
          </div>
        ) : (
          <div className={styles.view}>
            <p className={shared.text}>{copy.empty}</p>
            <Button
              variant="secondary"
              size="sm"
              className={styles.add}
              iconStart={<Plus size={15} aria-hidden />}
              onClick={() => {
                setError(null)
                setEditing(true)
              }}
            >
              Add {kind} address
            </Button>
          </div>
        )}
      </Collapse>

      <Collapse show={editing}>
        <form className={shared.form} onSubmit={(event) => void submit(event)} noValidate>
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
              accessNotes: errors.accessNotes?.message,
            }}
            countryOptions={COUNTRY_OPTIONS}
            notes={
              <Controller
                control={control}
                name="accessNotes"
                render={({ field }) => (
                  <AddressNotesField
                    label={copy.notes}
                    placeholder={copy.placeholder}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.accessNotes?.message}
                  />
                )}
              />
            }
          />
          <div className={shared.actions}>
            <Button type="submit" size="sm" loading={isSubmitting}>
              Save address
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => {
                form.reset()
                setError(null)
                setEditing(false)
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Collapse>

      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
    </article>
  )
}

interface AddressBookProps {
  addresses: Profile['addresses']
  onSaved: (profile: Profile) => void
}

/** G47 home and delivery addresses. Orders keep the address they were sent to; these are used for new ones. */
export function AddressBook({ addresses, onSaved }: AddressBookProps) {
  return (
    <ProfileSection
      id="addresses"
      icon={MapPin}
      title="Addresses"
      description="Saved for new orders and home visits. Orders already on their way keep the address they were sent to; change those from Orders."
    >
      <div className={styles.grid}>
        <AddressCard kind="home" address={addresses.home} onSaved={onSaved} />
        <AddressCard kind="delivery" address={addresses.delivery} onSaved={onSaved} />
      </div>
    </ProfileSection>
  )
}

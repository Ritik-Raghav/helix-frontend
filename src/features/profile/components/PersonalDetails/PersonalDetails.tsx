import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, Pencil, UserRound } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { PhoneField } from '@/components/ui/Select/PhoneField'
import { Select } from '@/components/ui/Select/Select'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { getSignUpOptions } from '@/features/onboarding/steps/account/api/registrationApi'
import { CodeVerification } from '@/features/onboarding/steps/account/components/CodeVerification/CodeVerification'
import {
  completeEmail,
  IDLE_VERIFICATION as IDLE,
  stateFor,
  type CodeVerificationState,
} from '@/features/onboarding/steps/account/model/verification'
import { DIAL_CODE_OPTIONS } from '@/features/onboarding/steps/account/model/countries'
import { toApiError } from '@/lib/api/errors'
import { changeContact } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import {
  countryName,
  deviceTimeZone,
  formatDay,
  formatPhone,
  joinPhone,
  splitPhone,
  timeZones,
  zoneLabel,
} from '../../model/format'
import { useFlash } from '../../hooks/useFlash'
import type { ContactResult, Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './PersonalDetails.module.css'

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Please enter a valid email address.')),
  phoneCountry: z.string().min(2),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[\d\s()-]{5,20}$/, 'Please enter a valid phone number.'),
  timezone: z.string().min(1),
  currentPassword: z.string(),
})

type Values = z.infer<typeof schema>

/** The typed number as E.164, or null while it is too short to text. */
const typedNumber = (country: string, number: string) =>
  number.replace(/\D/g, '').replace(/^0+/, '').length >= 6 ? joinPhone(country, number) : null

function blockedText(phone: boolean, email: boolean) {
  if (phone && email) return 'Verify your new email and mobile number to save them. '
  if (email) return 'Verify your new email to save it. '
  return phone ? 'Verify your new mobile number to save it. ' : ''
}

interface PersonalDetailsProps {
  details: Profile['details']
  onSaved: (result: ContactResult) => void
}

function LockedFact({ label, value }: { label: string; value: string }) {
  return (
    <div className={shared.fact}>
      <dt className={shared.label}>
        {label}
        <Lock size={11} strokeWidth={2} aria-label="Locked" />
      </dt>
      <dd className={shared.value}>{value}</dd>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={shared.fact}>
      <dt className={shared.label}>{label}</dt>
      <dd className={shared.value}>{value}</dd>
    </div>
  )
}

/** G47 personal and contact details. Name, date of birth and country stay locked (identity and prescribing rules). */
export function PersonalDetails({ details, onSaved }: PersonalDetailsProps) {
  const [editing, setEditing] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [saved, setSaved, clearSaved] = useFlash()
  const [verifyPhone, setVerifyPhone] = useState(false)
  const [verifyEmail, setVerifyEmail] = useState(false)
  const [verification, setVerification] = useState<CodeVerificationState>(IDLE)
  const [emailVerification, setEmailVerification] = useState<CodeVerificationState>(IDLE)
  const phone = splitPhone(details.phone)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      email: details.email,
      phoneCountry: phone.country,
      phoneNumber: phone.number,
      timezone: details.timezone,
      currentPassword: '',
    },
    mode: 'onTouched',
  })
  const {
    control,
    register,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = form
  const [email, phoneCountry, phoneNumber, timezone] = useWatch({
    control,
    name: ['email', 'phoneCountry', 'phoneNumber', 'timezone'],
  })
  const emailChanged = email.trim().toLowerCase() !== details.email
  const device = deviceTimeZone()
  const phoneChanged = joinPhone(phoneCountry, phoneNumber) !== details.phone
  const newNumber = phoneChanged ? typedNumber(phoneCountry, phoneNumber) : null
  // A code proves one number or address: typing a different one starts again.
  const phoneState = stateFor(verification, newNumber)
  const phoneBlocked = phoneChanged && verifyPhone && phoneState.status !== 'verified'
  const newEmail = emailChanged ? completeEmail(email) : null
  const emailState = stateFor(emailVerification, newEmail)
  const emailBlocked = emailChanged && verifyEmail && emailState.status !== 'verified'

  useEffect(() => {
    if (!editing) return
    let active = true
    getSignUpOptions()
      .then((options) => {
        if (!active) return
        setVerifyPhone(options.phoneVerification)
        setVerifyEmail(options.emailVerification)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [editing])

  const submit = form.handleSubmit(async (values) => {
    setFormError(null)
    if (emailChanged && !values.currentPassword) {
      setError('currentPassword', { message: 'Enter your password to change your email.' }, { shouldFocus: true })
      return
    }
    const nextPhone = joinPhone(values.phoneCountry, values.phoneNumber)
    if (emailBlocked) {
      setError('email', { message: 'Verify your new email to save it.' }, { shouldFocus: true })
      return
    }
    if (phoneBlocked) {
      setError('phoneNumber', { message: 'Verify your new mobile number to save it.' }, { shouldFocus: true })
      return
    }
    try {
      onSaved(
        await changeContact({
          ...(emailChanged
            ? {
                email: values.email,
                currentPassword: values.currentPassword,
                ...(emailState.status === 'verified' ? { emailVerificationToken: emailState.token } : {}),
              }
            : {}),
          ...(nextPhone !== details.phone
            ? { phone: nextPhone, ...(phoneState.status === 'verified' ? { phoneVerificationToken: phoneState.token } : {}) }
            : {}),
          ...(values.timezone !== details.timezone ? { timezone: values.timezone } : {}),
        }),
      )
      setEditing(false)
      setVerification(IDLE)
      setEmailVerification(IDLE)
      setSaved('Your details are saved.')
    } catch (err) {
      const error = toApiError(err)
      if (error.code === 'PHONE_NOT_VERIFIED') {
        setVerifyPhone(true)
        setVerification(IDLE)
        setError('phoneNumber', { message: 'Please verify your new mobile number again.' }, { shouldFocus: true })
      } else if (error.code === 'EMAIL_NOT_VERIFIED') {
        setVerifyEmail(true)
        setEmailVerification(IDLE)
        setError('email', { message: 'Please verify your new email again.' }, { shouldFocus: true })
      } else if (error.field === 'currentPassword' || error.field === 'email') {
        setError(error.field, { message: error.message }, { shouldFocus: true })
      } else if (error.field === 'phone') {
        setError('phoneNumber', { message: error.message }, { shouldFocus: true })
      } else {
        setFormError(messageFor(err, "We couldn't save your details. Please try again."))
      }
    }
  })

  const unchanged =
    !emailChanged && joinPhone(phoneCountry, phoneNumber) === details.phone && timezone === details.timezone

  return (
    <ProfileSection
      id="details"
      icon={UserRound}
      title="Personal details"
      description="The details HELIXA uses to reach you and to arrange your care."
      action={
        !editing && (
          <Button
            variant="ghost"
            size="sm"
            iconStart={<Pencil size={14} aria-hidden />}
            onClick={() => {
              clearSaved()
              setEditing(true)
            }}
          >
            Edit contact details
          </Button>
        )
      }
    >
      <dl className={shared.facts}>
        <LockedFact label="Full name" value={details.fullName} />
        <LockedFact label="Date of birth" value={formatDay(details.dateOfBirth)} />
        <LockedFact label="Country of residence" value={countryName(details.countryCode)} />
        {!editing && (
          <>
            <Fact label="Email" value={details.email} />
            <Fact label="Mobile number" value={formatPhone(details.phone)} />
            <Fact label="Time zone" value={zoneLabel(details.timezone)} />
          </>
        )}
      </dl>
      <p className={shared.fine}>
        <Lock size={11} strokeWidth={2} aria-hidden className={styles.inlineIcon} /> To correct your name, date of birth or
        country, contact the Concierge Desk. They confirm your identity and the rules for care where you live.
      </p>

      <Collapse show={Boolean(saved) && !editing}>
        <Alert tone="info">{saved}</Alert>
      </Collapse>

      <Collapse show={editing}>
        <form className={shared.form} onSubmit={(event) => void submit(event)} noValidate>
          <div className={shared.formGrid}>
            <div className={shared.full}>
              <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
              <Collapse show={emailChanged && verifyEmail}>
                <CodeVerification channel="email" target={newEmail} state={emailState} onChange={setEmailVerification} />
              </Collapse>
            </div>
            <Collapse show={emailChanged} className={shared.full}>
              <PasswordField
                label="Your password"
                autoComplete="current-password"
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />
            </Collapse>
            <div className={shared.full}>
              <PhoneField
                label="Mobile number"
                dialCodeOptions={DIAL_CODE_OPTIONS}
                dialCodeProps={register('phoneCountry')}
                numberProps={{ placeholder: '7700 900142', ...register('phoneNumber') }}
                error={errors.phoneNumber?.message}
              />
              <Collapse show={phoneChanged && verifyPhone}>
                <CodeVerification channel="phone" target={newNumber} state={phoneState} onChange={setVerification} />
              </Collapse>
            </div>
            <Select
              label="Time zone"
              className={shared.full}
              options={timeZones(details.timezone, device).map((zone) => ({ value: zone, label: zoneLabel(zone) }))}
              error={errors.timezone?.message}
              {...register('timezone')}
            />
          </div>
          {device && device !== timezone && (
            <button
              type="button"
              className={shared.quietLink}
              onClick={() => setValue('timezone', device, { shouldDirty: true })}
            >
              Use this device's time zone ({zoneLabel(device)})
            </button>
          )}
          <p className={shared.fine}>
            {blockedText(phoneBlocked, emailBlocked)}
            Times for consultations and your schedule are shown in this time zone. A new email is used for sign-in
            straight away.
          </p>
          <Collapse show={Boolean(formError)}>
            <Alert tone="error">{formError}</Alert>
          </Collapse>
          <div className={shared.actions}>
            <Button type="submit" size="sm" loading={isSubmitting} disabled={unchanged || phoneBlocked || emailBlocked}>
              Save details
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => {
                form.reset()
                setFormError(null)
                setVerification(IDLE)
                setEmailVerification(IDLE)
                setEditing(false)
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Collapse>
    </ProfileSection>
  )
}

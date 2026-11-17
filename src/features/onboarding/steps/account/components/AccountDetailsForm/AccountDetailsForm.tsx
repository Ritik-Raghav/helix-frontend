import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { PasswordStrength } from '@/components/ui/PasswordStrength/PasswordStrength'
import { PhoneField } from '@/components/ui/Select/PhoneField'
import { Select } from '@/components/ui/Select/Select'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../../../components/StepActions/StepActions'
import {
  accountSchema,
  latestAllowedBirthDate,
  type AccountFormInput,
  type AccountFormValues,
} from '../../model/accountSchema'
import { getSignUpOptions } from '../../api/registrationApi'
import { COUNTRY_OPTIONS, DEFAULT_COUNTRY, DIAL_CODE_OPTIONS, findCountry } from '../../model/countries'
import type { ContactProofs } from '../../hooks/useAccountRegistration'
import type { SignUpFailure } from '../../model/errorMessages'
import { completeEmail, IDLE_VERIFICATION, stateFor, type CodeVerificationState } from '../../model/verification'
import { CodeVerification } from '../CodeVerification/CodeVerification'
import styles from './AccountDetailsForm.module.css'

const EMPTY_VALUES: AccountFormInput = {
  fullName: '',
  email: '',
  phoneCountry: DEFAULT_COUNTRY,
  phoneNumber: '',
  dateOfBirth: '',
  country: DEFAULT_COUNTRY,
  password: '',
  confirmPassword: '',
  isAdult: false,
  isResident: false,
  canReceiveMedication: false,
}

const ELIGIBILITY = [
  { name: 'isAdult', label: 'I confirm I am 18 years or older.' },
  { name: 'isResident', label: 'I confirm I am a resident of a country where HELIXA operates.' },
  { name: 'canReceiveMedication', label: 'I confirm I can receive medication and formulations at my address.' },
] as const

interface AccountDetailsFormProps {
  /** Previously submitted details, when the guest returns to edit them. */
  initialValues?: AccountFormValues | null
  onSubmit: (values: AccountFormValues, proofs: ContactProofs) => Promise<SignUpFailure | null>
}

/** "+44" + "07700 900142" → "+447700900142"; null while too short to be a number. */
function toE164(phoneCountry: string, phoneNumber: string) {
  const digits = phoneNumber.replace(/[^\d]/g, '').replace(/^0+/, '')
  const dialCode = findCountry(phoneCountry)?.dialCode
  return dialCode && digits.length >= 6 ? `${dialCode}${digits}` : null
}

function blockedText(phone: boolean, email: boolean) {
  if (phone && email) return 'Verify your mobile number and email to continue.'
  return phone ? 'Verify your mobile number to continue.' : 'Verify your email address to continue.'
}

export function AccountDetailsForm({ initialValues, onSubmit }: AccountDetailsFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AccountFormInput, unknown, AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: initialValues ?? EMPTY_VALUES,
    mode: 'onTouched',
  })

  const [password, confirmPassword, phoneCountry, phoneNumber, emailValue] = useWatch({
    control,
    name: ['password', 'confirmPassword', 'phoneCountry', 'phoneNumber', 'email'],
  })
  const passwordsMatch = Boolean(confirmPassword) && password === confirmPassword

  // The server says whether the mobile number and the email must be verified here before the account is created.
  const [phoneRequired, setPhoneRequired] = useState(false)
  const [emailRequired, setEmailRequired] = useState(false)
  useEffect(() => {
    let active = true
    getSignUpOptions()
      .then((options) => {
        if (!active) return
        setPhoneRequired(options.phoneVerification)
        setEmailRequired(options.emailVerification)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const phone = toE164(phoneCountry, phoneNumber)
  const email = completeEmail(emailValue)
  const [phoneVerification, setPhoneVerification] = useState<CodeVerificationState>(IDLE_VERIFICATION)
  const [emailVerification, setEmailVerification] = useState<CodeVerificationState>(IDLE_VERIFICATION)
  const phoneState = stateFor(phoneVerification, phone)
  const emailState = stateFor(emailVerification, email)
  const phoneMissing = phoneRequired && phoneState.status !== 'verified'
  const emailMissing = emailRequired && emailState.status !== 'verified'
  const blocked = phoneMissing || emailMissing

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    if (emailMissing) {
      setError('email', { message: 'Please verify your email address to continue.' }, { shouldFocus: true })
      return
    }
    if (phoneMissing) {
      setError('phoneNumber', { message: 'Please verify your mobile number to continue.' }, { shouldFocus: true })
      return
    }
    const failure = await onSubmit(values, {
      phone: phoneState.status === 'verified' ? phoneState.token : undefined,
      email: emailState.status === 'verified' ? emailState.token : undefined,
    })
    if (!failure) return
    if (failure.field === 'phoneNumber') {
      setPhoneVerification(IDLE_VERIFICATION)
      setPhoneRequired(true)
    }
    if (failure.field === 'email' && emailRequired) setEmailVerification(IDLE_VERIFICATION)
    if (failure.field) setError(failure.field, { message: failure.message }, { shouldFocus: true })
    else setFormError(failure.message)
  })

  const eligibilityError = ELIGIBILITY.some(({ name }) => errors[name])
    ? 'Please confirm each statement to continue.'
    : undefined

  return (
    <Card accent>
      <form onSubmit={submit} noValidate>
        <motion.div className={styles.sections} variants={stagger(0.06, 0.1)}>
          <Reveal>
            <h2 className={styles.sectionTitle}>Your details</h2>
          </Reveal>

          <Reveal className={styles.grid}>
            <TextField
              label="Full name"
              autoComplete="name"
              placeholder="As shown on your passport"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <TextField
              label="Date of birth"
              type="date"
              autoComplete="bday"
              max={latestAllowedBirthDate()}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
            <div className={emailRequired ? styles.full : undefined}>
              <TextField
                label="Email address"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email')}
              />
              {emailRequired && (
                <CodeVerification channel="email" target={email} state={emailState} onChange={setEmailVerification} />
              )}
            </div>
            <div className={phoneRequired ? styles.full : undefined}>
              <PhoneField
                label={phoneRequired ? 'Mobile number' : 'Phone number'}
                dialCodeOptions={DIAL_CODE_OPTIONS}
                dialCodeProps={register('phoneCountry')}
                numberProps={{ placeholder: '7700 900142', ...register('phoneNumber') }}
                error={errors.phoneCountry?.message ?? errors.phoneNumber?.message}
              />
              {phoneRequired && (
                <CodeVerification channel="phone" target={phone} state={phoneState} onChange={setPhoneVerification} />
              )}
            </div>
            <Select
              label="Country of residence"
              autoComplete="country"
              options={COUNTRY_OPTIONS}
              className={styles.full}
              error={errors.country?.message}
              {...register('country')}
            />
            <div>
              <PasswordField
                label="Password"
                autoComplete="new-password"
                placeholder="At least 10 characters"
                error={errors.password?.message}
                {...register('password')}
              />
              <PasswordStrength password={password} />
            </div>
            <PasswordField
              label="Confirm password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              error={errors.confirmPassword?.message}
              success={passwordsMatch ? 'Passwords match' : undefined}
              {...register('confirmPassword')}
            />
          </Reveal>

          <Reveal className={styles.eligibility}>
            <div className={styles.eligibilityHeader}>
              <h2 className={styles.sectionTitle}>Eligibility</h2>
              <p className={styles.sectionHint}>
                We need these to provide care and prescriptions that meet the rules where you live.
              </p>
            </div>
            <fieldset className={styles.checkboxes} aria-describedby={eligibilityError ? 'eligibility-error' : undefined}>
              <legend className="sr-only">Eligibility confirmations</legend>
              {ELIGIBILITY.map(({ name, label }) => (
                <Checkbox key={name} label={label} invalid={Boolean(errors[name])} {...register(name)} />
              ))}
            </fieldset>
            <Collapse show={Boolean(eligibilityError)}>
              <p id="eligibility-error" className={styles.groupError} role="alert">
                {eligibilityError}
              </p>
            </Collapse>
          </Reveal>

          <Collapse show={Boolean(formError)}>
            <Alert tone="error">{formError}</Alert>
          </Collapse>

          <Reveal>
            <StepActions
              start={
                blocked ? <p className={styles.blockedNote}>{blockedText(phoneMissing, emailMissing)}</p> : undefined
              }
            >
              <Button
                type="submit"
                disabled={blocked}
                loading={isSubmitting}
                loadingLabel="Creating your account"
                iconEnd={<ArrowRight size={16} aria-hidden />}
              >
                Continue
              </Button>
            </StepActions>
          </Reveal>
        </motion.div>
      </form>
    </Card>
  )
}

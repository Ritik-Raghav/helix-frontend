import { useState } from 'react'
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
import { COUNTRY_OPTIONS, DEFAULT_COUNTRY, DIAL_CODE_OPTIONS } from '../../model/countries'
import type { SignUpFailure } from '../../model/errorMessages'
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
  onSubmit: (values: AccountFormValues) => Promise<SignUpFailure | null>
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

  const [password, confirmPassword] = useWatch({ control, name: ['password', 'confirmPassword'] })
  const passwordsMatch = Boolean(confirmPassword) && password === confirmPassword

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const failure = await onSubmit(values)
    if (!failure) return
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
            <PhoneField
              label="Phone number"
              dialCodeOptions={DIAL_CODE_OPTIONS}
              dialCodeProps={register('phoneCountry')}
              numberProps={{ placeholder: '7700 900142', ...register('phoneNumber') }}
              error={errors.phoneCountry?.message ?? errors.phoneNumber?.message}
            />
            <TextField
              label="Date of birth"
              type="date"
              autoComplete="bday"
              max={latestAllowedBirthDate()}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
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
            <StepActions>
              <Button
                type="submit"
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

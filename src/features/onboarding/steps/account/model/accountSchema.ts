import { z } from 'zod'
import { PASSWORD_MIN_LENGTH } from '@/lib/passwordStrength'
import { findCountry } from './countries'

const MIN_AGE = 18

function ageOn(dateOfBirth: Date, today = new Date()): number {
  let age = today.getFullYear() - dateOfBirth.getFullYear()
  const beforeBirthday =
    today.getMonth() < dateOfBirth.getMonth() ||
    (today.getMonth() === dateOfBirth.getMonth() && today.getDate() < dateOfBirth.getDate())
  return beforeBirthday ? age - 1 : age
}

const mustConfirm = (message: string) => z.boolean().refine((v) => v, { message })

export const accountSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your full name.').max(120, 'Please use 120 characters or fewer.'),
    email: z.string().trim().min(1, 'Please enter your email address.').pipe(z.email('Please enter a valid email address.')),
    phoneCountry: z.string().refine((code) => Boolean(findCountry(code)), 'Please choose a dialling code.'),
    phoneNumber: z
      .string()
      .trim()
      .min(1, 'Please enter your phone number.')
      .transform((v) => v.replace(/[\s()-]/g, '').replace(/^0+/, ''))
      .pipe(z.string().regex(/^\d{6,14}$/, 'Please enter a valid phone number.')),
    dateOfBirth: z
      .string()
      .min(1, 'Please enter your date of birth.')
      .refine((v) => !Number.isNaN(Date.parse(v)), 'Please enter a valid date.')
      .refine((v) => new Date(v) <= new Date(), 'Date of birth cannot be in the future.')
      .refine((v) => ageOn(new Date(v)) >= MIN_AGE, `You must be ${MIN_AGE} or older to join HELIXA.`)
      .refine((v) => ageOn(new Date(v)) <= 120, 'Please enter a valid date of birth.'),
    country: z.string().min(1, 'Please choose your country of residence.'),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/\d/, 'Include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    isAdult: mustConfirm('Please confirm you are 18 or older.'),
    isResident: mustConfirm('Please confirm your country of residence is supported.'),
    canReceiveMedication: mustConfirm('Please confirm you can receive deliveries at your address.'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

export type AccountFormInput = z.input<typeof accountSchema>
export type AccountFormValues = z.output<typeof accountSchema>

/** The latest date of birth that satisfies the minimum age, for the date picker. */
export function latestAllowedBirthDate(): string {
  const date = new Date()
  date.setFullYear(date.getFullYear() - MIN_AGE)
  return date.toISOString().slice(0, 10)
}

import type { ApiError } from '@/lib/api/errors'
import type { AccountFormValues } from './accountSchema'

const CONNECTION_MESSAGE = "We couldn't reach HELIXA. Please check your connection and try again."

export interface SignUpFailure {
  /** When set, the message belongs beside this field rather than in a banner. */
  field?: keyof AccountFormValues
  message: string
}

export function describeSignUpError(error: ApiError): SignUpFailure {
  if (error.kind === 'network' || error.kind === 'timeout') return { message: CONNECTION_MESSAGE }

  switch (error.code) {
    case 'EMAIL_TAKEN':
      return { field: 'email', message: 'An account already exists with this email. Try signing in instead.' }
    case 'PHONE_INVALID':
      return { field: 'phoneNumber', message: 'Please check your phone number and dialling code.' }
    case 'PHONE_NOT_VERIFIED':
      return { field: 'phoneNumber', message: 'Please verify your mobile number again before continuing.' }
    case 'EMAIL_NOT_VERIFIED':
      return { field: 'email', message: 'Please verify your email address again before continuing.' }
    case 'COUNTRY_NOT_SUPPORTED':
      return { field: 'country', message: 'HELIXA is not yet available in this country.' }
    case 'UNDERAGE':
      return { field: 'dateOfBirth', message: 'You must be 18 or older to join HELIXA.' }
    case 'INVALID_DATE_OF_BIRTH':
      return { field: 'dateOfBirth', message: 'Please enter a valid date of birth.' }
    case 'PASSWORD_TOO_WEAK':
      return { field: 'password', message: 'Please choose a stronger password.' }
  }

  if (error.status === 429) return { message: 'Too many attempts. Please wait a moment before trying again.' }
  if (error.code === 'VALIDATION_ERROR') return { message: 'Some details are missing or invalid. Please check the form.' }
  return { message: 'Something went wrong while creating your account. Please try again.' }
}

export function describeVerifyError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') return CONNECTION_MESSAGE

  switch (error.code) {
    case 'INVALID_EMAIL_CODE':
      return 'The email code is incorrect. Please check it and try again.'
    case 'INVALID_PHONE_CODE':
      return error.message || 'The SMS code is incorrect. Please check it and try again.'
    case 'TOO_MANY_ATTEMPTS':
      return 'Too many wrong codes. Please ask for a new code.'
    case 'SMS_UNAVAILABLE':
      return error.message
    case 'INVALID_CODES':
      return 'Neither code matched. Please check both and try again.'
    case 'CODE_EXPIRED':
      return 'This code has expired. Please request a new one.'
  }

  if (error.status === 429) return 'Too many attempts. Please wait a moment before trying again.'
  return 'Something went wrong while verifying your details. Please try again.'
}

/** Changing the number before it's verified. */
export function describePhoneChangeError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') return CONNECTION_MESSAGE
  if (error.status === 400 || error.status === 409 || error.status === 429) return error.message
  return "We couldn't update your number. Please try again."
}

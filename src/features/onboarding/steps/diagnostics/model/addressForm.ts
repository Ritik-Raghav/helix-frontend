import { z } from 'zod'
import type { CollectionAddress } from './types'

export const ACCESS_NOTES_MAX = 300

const optionalText = (max: number) => z.string().trim().max(max, `Please use ${max} characters or fewer.`)

/** Address fields shared by every diagnostics form (kit collection, ring delivery). */
export const addressFormShape = {
  line1: z.string().trim().min(1, 'Please enter the first line of the address.').max(120),
  line2: optionalText(120),
  city: z.string().trim().min(1, 'Please enter the town or city.').max(80),
  region: optionalText(80),
  postcode: z
    .string()
    .trim()
    .min(2, 'Please enter the postcode.')
    .max(12, 'Please enter a valid postcode.')
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]*$/, 'Please enter a valid postcode.'),
  countryCode: z.string().length(2, 'Please choose a country.'),
  accessNotes: optionalText(ACCESS_NOTES_MAX),
}

export type AddressFormValues = {
  [K in keyof typeof addressFormShape]: z.infer<(typeof addressFormShape)[K]>
}

export type AddressFieldName = Exclude<keyof AddressFormValues, 'accessNotes'>

/** Server field names ("address.postcode") mapped to form fields ("postcode"). */
export const SERVER_ADDRESS_FIELDS: Record<string, keyof AddressFormValues> = {
  'address.line1': 'line1',
  'address.line2': 'line2',
  'address.city': 'city',
  'address.region': 'region',
  'address.postcode': 'postcode',
  'address.countryCode': 'countryCode',
  'address.accessNotes': 'accessNotes',
}

export function initialAddressValues(
  address: CollectionAddress | null | undefined,
  defaultCountry: string,
  countries: readonly string[],
): AddressFormValues {
  return {
    line1: address?.line1 ?? '',
    line2: address?.line2 ?? '',
    city: address?.city ?? '',
    region: address?.region ?? '',
    postcode: address?.postcode ?? '',
    countryCode: address?.countryCode ?? (countries.includes(defaultCountry) ? defaultCountry : (countries[0] ?? '')),
    accessNotes: address?.accessNotes ?? '',
  }
}

const orNull = (value: string) => value.trim() || null

export function toAddressPayload(values: AddressFormValues): CollectionAddress {
  return {
    line1: values.line1.trim(),
    line2: orNull(values.line2),
    city: values.city.trim(),
    region: orNull(values.region),
    postcode: values.postcode.trim().toUpperCase(),
    countryCode: values.countryCode,
    accessNotes: orNull(values.accessNotes),
  }
}

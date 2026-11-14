import { COUNTRIES, findCountry } from '@/features/onboarding/steps/account/model/countries'
import type { GuestRoute } from '@/features/auth/model/types'
import type { RequestStatus } from './types'

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const dateTime = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** "18 April 1970" from "1970-04-18" (date only, never shifted by time zone). */
export const formatDay = (day: string) => longDate.format(new Date(`${day.slice(0, 10)}T00:00:00Z`))

const localDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** "14 November 2026" for a moment in time, on the viewer's own calendar. */
export const formatDate = (iso: string) => localDate.format(new Date(iso))

/** "14 Nov, 09:30" in the viewer's own time zone. */
export const formatMoment = (iso: string) => dateTime.format(new Date(iso))

export const countryName = (code: string) => findCountry(code)?.name ?? code

export const ROUTE_TEXT: Record<GuestRoute, { label: string; text: string }> = {
  voyage: {
    label: 'Voyage guest',
    text: 'Your care continues on board, with onboard consultations, therapies and your Personal Health Blueprint™.',
  },
  'non-voyage': {
    label: 'Non-Voyage guest',
    text: 'Your care happens at home and online: diagnostics, consultations and your programmes, without a voyage.',
  },
}

export const REQUEST_TEXT: Partial<Record<RequestStatus, string>> = {
  requested: 'Requested',
  pending_approval: 'With the team',
  approved: 'Approved',
  declined: 'Declined',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const isOpenRequest = (status: RequestStatus | undefined) =>
  status === 'requested' || status === 'pending_approval' || status === 'approved'

/** Splits "+447911123456" into the dialling-code country and the national number. */
export function splitPhone(e164: string): { country: string; number: string } {
  const match = [...COUNTRIES]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((country) => e164.startsWith(country.dialCode))
  return match ? { country: match.code, number: e164.slice(match.dialCode.length) } : { country: 'GB', number: e164 }
}

export const joinPhone = (country: string, number: string) =>
  `${findCountry(country)?.dialCode ?? ''}${number.replace(/[^\d]/g, '').replace(/^0+/, '')}`

/** Readable "+44 7911 123456" for display. */
export function formatPhone(e164: string) {
  const { country, number } = splitPhone(e164)
  const dial = findCountry(country)?.dialCode ?? ''
  return `${dial} ${number.replace(/(\d{4})(?=\d)/, '$1 ')}`.trim()
}

let zones: string[] | null = null
/** Every IANA time zone the browser knows, e.g. "Europe/London", plus the saved and device zones (some use older names). */
export function timeZones(...wanted: string[]) {
  zones ??= Intl.supportedValuesOf('timeZone')
  const known = zones
  return [...new Set(wanted.filter((zone) => zone && !known.includes(zone))), ...known]
}

export const zoneLabel = (zone: string) => zone.replace(/_/g, ' ').replace(/\//g, ' / ')

export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

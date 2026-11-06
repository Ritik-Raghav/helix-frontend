import { z } from 'zod'
import type { SaveBloodTestRequest } from '../api/bloodTestApi'
import { addressFormShape, initialAddressValues, toAddressPayload } from './addressForm'
import type { BloodTestRequest, CollectionMethod, TimeSlot } from './types'

/** The phlebotomist needs a few days' notice; the window keeps planning realistic. */
export const EARLIEST_VISIT_DAYS = 3
export const LONGEST_WINDOW_DAYS = 14

const DAY_MS = 24 * 60 * 60 * 1000

/** YYYY-MM-DD, `days` from today (local date). */
export function isoDateFromToday(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

const timeSlots = ['morning', 'midday', 'afternoon'] as const satisfies readonly TimeSlot[]

export function collectionSchema(collection: CollectionMethod) {
  return z
    .object({
      ...addressFormShape,
      preferredFrom: z.string(),
      preferredTo: z.string(),
      preferredTimeSlot: z.enum(timeSlots).nullable(),
    })
    .superRefine((values, ctx) => {
      if (collection !== 'home_visit') return
      const earliest = isoDateFromToday(EARLIEST_VISIT_DAYS)

      if (!values.preferredFrom) {
        ctx.addIssue({ code: 'custom', path: ['preferredFrom'], message: 'Please choose the first date that suits you.' })
      } else if (values.preferredFrom < earliest) {
        ctx.addIssue({
          code: 'custom',
          path: ['preferredFrom'],
          message: `The earliest visit is ${EARLIEST_VISIT_DAYS} days from today.`,
        })
      }

      if (!values.preferredTo) {
        ctx.addIssue({ code: 'custom', path: ['preferredTo'], message: 'Please choose the last date that suits you.' })
      } else if (values.preferredFrom) {
        const span = Date.parse(values.preferredTo) - Date.parse(values.preferredFrom)
        if (span < 0) {
          ctx.addIssue({ code: 'custom', path: ['preferredTo'], message: 'Please choose a date on or after the first.' })
        } else if (span > LONGEST_WINDOW_DAYS * DAY_MS) {
          ctx.addIssue({
            code: 'custom',
            path: ['preferredTo'],
            message: `Please keep the window to ${LONGEST_WINDOW_DAYS} days or fewer.`,
          })
        }
      }

      if (!values.preferredTimeSlot) {
        ctx.addIssue({ code: 'custom', path: ['preferredTimeSlot'], message: 'Please choose a time of day.' })
      }
    })
}

export type CollectionFormValues = z.infer<ReturnType<typeof collectionSchema>>

export function initialCollectionValues(
  request: BloodTestRequest | null,
  defaultCountry: string,
  countries: readonly string[],
): CollectionFormValues {
  return {
    ...initialAddressValues(request?.address, defaultCountry, countries),
    preferredFrom: request?.preferredWindow?.from ?? '',
    preferredTo: request?.preferredWindow?.to ?? '',
    preferredTimeSlot: request?.preferredTimeSlot ?? null,
  }
}

export function toSaveRequest(values: CollectionFormValues, collection: CollectionMethod): SaveBloodTestRequest {
  const homeVisit = collection === 'home_visit'
  return {
    address: toAddressPayload(values),
    preferredWindow: homeVisit ? { from: values.preferredFrom, to: values.preferredTo } : null,
    preferredTimeSlot: homeVisit ? values.preferredTimeSlot : null,
  }
}

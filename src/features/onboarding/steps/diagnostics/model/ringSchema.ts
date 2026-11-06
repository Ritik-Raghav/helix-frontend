import { z } from 'zod'
import type { SaveRingOrderRequest } from '../api/ringApi'
import { addressFormShape, initialAddressValues, toAddressPayload } from './addressForm'
import type { RingSetup } from './types'

/** A ring size, or "kit" when the guest doesn't know their size. */
export type SizeChoice = number | 'kit'

export const ringOrderSchema = z
  .object({
    ...addressFormShape,
    sizeChoice: z.union([z.number().int(), z.literal('kit')]).nullable(),
  })
  .refine((values) => values.sizeChoice !== null, {
    path: ['sizeChoice'],
    message: 'Please choose your ring size, or ask for a sizing kit.',
  })

export type RingOrderFormValues = z.infer<typeof ringOrderSchema>

export function initialRingValues({ order, defaults }: RingSetup, countries: readonly string[]): RingOrderFormValues {
  return {
    ...initialAddressValues(order?.address ?? defaults.address, defaults.countryCode, countries),
    sizeChoice: order ? (order.sizingKit ? 'kit' : order.size) : null,
  }
}

export function toSaveRingRequest(values: RingOrderFormValues): SaveRingOrderRequest {
  const { sizeChoice } = values
  return {
    size: typeof sizeChoice === 'number' ? sizeChoice : null,
    sizingKit: sizeChoice === 'kit',
    address: toAddressPayload(values),
  }
}

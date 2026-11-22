import type { CollectionAddress, TimeSlot } from './types'
import { TIME_SLOT_OPTIONS } from './content'

export const addressLine = (address: CollectionAddress | null) =>
  address ? [address.line1, address.line2, address.city, address.postcode].filter(Boolean).join(', ') : null

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const day = (iso: string) => dayFormat.format(new Date(`${iso}T12:00:00`))

/** "Mon 24 Nov – Fri 28 Nov · Morning · 7–10 am", or null when no preference was given. */
export function visitWindow(window: { from: string; to: string } | null, slot: TimeSlot | null) {
  if (!window) return null
  const label = TIME_SLOT_OPTIONS.find((option) => option.value === slot)?.label
  return [`${day(window.from)} – ${day(window.to)}`, label].filter(Boolean).join(' · ')
}

/** A draft is saved but not yet sent; anything else has been placed. */
export const orderState = (status: string) => (status.toLowerCase() === 'draft' ? 'ready' : 'ordered')

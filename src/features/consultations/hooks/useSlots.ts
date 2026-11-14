import { getAvailableSlots } from '../api/consultationsApi'
import { guestTimeZone } from '../model/format'
import type { ProgrammeCode } from '../model/types'
import { useRemote } from '@/hooks/useRemote'

/** Free times for a new booking (programme) or for moving an existing consultation. */
export function useSlots(query: { programme: ProgrammeCode } | { consultationId: string }) {
  const key = 'programme' in query ? query.programme : query.consultationId
  // Free times change constantly: never show a remembered list.
  const failure = "We couldn't load the available times."
  return useRemote(() => getAvailableSlots(query, guestTimeZone()), key, failure, failure, { remember: false })
}

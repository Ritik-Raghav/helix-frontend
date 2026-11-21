import { getAvailableSlots } from '../api/consultationsApi'
import { guestTimeZone } from '../model/format'
import type { PractitionerChoice, ProgrammeCode } from '../model/types'
import { useRemote } from '@/hooks/useRemote'

/** Free times for a new booking (programme) or for moving an existing consultation, with the chosen practitioner. */
export function useSlots(query: { programme: ProgrammeCode } | { consultationId: string }, practitioner: PractitionerChoice) {
  const key = `${'programme' in query ? query.programme : query.consultationId}:${practitioner}`
  // Free times change constantly: never show a remembered list.
  const failure = "We couldn't load the available times."
  return useRemote(() => getAvailableSlots(query, practitioner, guestTimeZone()), key, failure, failure, {
    remember: false,
  })
}

import { getConsultation } from '../api/consultationsApi'
import type { ConsultationDetail } from '../model/types'
import { rememberRemote, useRemote } from '@/hooks/useRemote'

const keyOf = (consultationId: string) => `consultation:${consultationId}`

/** After a change the server returned: the detail page opens on this copy, not an older remembered one. */
export const rememberConsultation = (consultation: ConsultationDetail) => rememberRemote(keyOf(consultation.id), consultation)

export const useConsultation = (consultationId: string) =>
  useRemote(
    () => getConsultation(consultationId),
    keyOf(consultationId),
    "We couldn't load this consultation.",
    "We couldn't find that consultation.",
  )

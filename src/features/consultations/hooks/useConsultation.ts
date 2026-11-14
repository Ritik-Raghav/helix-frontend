import { getConsultation } from '../api/consultationsApi'
import { useRemote } from '@/hooks/useRemote'

export const useConsultation = (consultationId: string) =>
  useRemote(
    () => getConsultation(consultationId),
    `consultation:${consultationId}`,
    "We couldn't load this consultation.",
    "We couldn't find that consultation.",
  )

import { env } from '@/config/env'
import { apiClient } from '@/lib/api/client'
import type {
  AvailableSlots,
  ConsultationDetail,
  ConsultationsHub,
  JoinResponse,
  PhoneFallbackResponse,
  PractitionerProfile,
  ProgrammeCode,
} from '../model/types'

const byId = (consultationId: string) => `/consultations/${encodeURIComponent(consultationId)}`

/** GET /api/consultations: both programme tracks, past consultations and the booking rules. */
export async function getConsultationsHub(): Promise<ConsultationsHub> {
  const { data } = await apiClient.get<ConsultationsHub>('/consultations')
  return data
}

/** GET /api/consultations/slots: free times for a programme (or for moving one consultation). */
export async function getAvailableSlots(
  query: { programme: ProgrammeCode } | { consultationId: string },
  timezone: string,
): Promise<AvailableSlots> {
  const { data } = await apiClient.get<AvailableSlots>('/consultations/slots', { params: { ...query, timezone } })
  return data
}

/** POST /api/consultations */
export async function bookConsultation(body: {
  programme: ProgrammeCode
  startsAt: string
  purpose?: string
}): Promise<ConsultationDetail> {
  const { data } = await apiClient.post<ConsultationDetail>('/consultations', body)
  return data
}

/** GET /api/consultations/:id */
export async function getConsultation(consultationId: string): Promise<ConsultationDetail> {
  const { data } = await apiClient.get<ConsultationDetail>(byId(consultationId))
  return data
}

/** POST /api/consultations/:id/reschedule */
export async function rescheduleConsultation(consultationId: string, startsAt: string): Promise<ConsultationDetail> {
  const { data } = await apiClient.post<ConsultationDetail>(`${byId(consultationId)}/reschedule`, { startsAt })
  return data
}

/** POST /api/consultations/:id/cancel */
export async function cancelConsultation(consultationId: string): Promise<ConsultationDetail> {
  const { data } = await apiClient.post<ConsultationDetail>(`${byId(consultationId)}/cancel`)
  return data
}

/** POST /api/consultations/:id/join: enters the waiting room and returns video credentials. */
export async function joinConsultation(consultationId: string): Promise<JoinResponse> {
  const { data } = await apiClient.post<JoinResponse>(`${byId(consultationId)}/join`)
  return data
}

/** POST /api/consultations/:id/phone-fallback: asks the practitioner to phone instead. */
export async function requestPhoneFallback(consultationId: string): Promise<PhoneFallbackResponse> {
  const { data } = await apiClient.post<PhoneFallbackResponse>(`${byId(consultationId)}/phone-fallback`)
  return data
}

/** GET /api/practitioners: the published practitioner profiles. */
export async function getPractitioners(): Promise<PractitionerProfile[]> {
  const { data } = await apiClient.get<{ practitioners: PractitionerProfile[] }>('/practitioners')
  return data.practitioners
}

/** Full URL for a photo path the API returned. */
/** Practitioner photos come as a CloudFront link on servers, or an API path (e.g. locally). */
export const photoSrc = (path: string | null) =>
  path ? (/^https:\/\//.test(path) ? path : `${env.apiBaseUrl}${path}`) : null

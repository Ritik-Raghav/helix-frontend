import { env } from '@/config/env'
import { apiClient } from '@/lib/api/client'
import type { ProgressResponse } from '../../../api/onboardingApi'
import type { ConsentSet, NotificationPreferences } from '../model/types'

/** GET /api/onboarding/consents: the server holds the legal wording, so it is never duplicated here. */
export async function getConsents(): Promise<ConsentSet> {
  const { data } = await apiClient.get<ConsentSet>('/onboarding/consents')
  return data
}

export interface SubmitConsentsRequest {
  /** Consent version the guest read (must match the server's current version). */
  version: string
  /** Keys of every consent the guest ticked: all required ones plus any optional ones. */
  accepted: string[]
  notificationPreferences: NotificationPreferences
}

/** POST /api/onboarding/consents: records each decision with IP and user agent. */
export async function submitConsents(body: SubmitConsentsRequest): Promise<ProgressResponse> {
  const { data } = await apiClient.post<ProgressResponse>('/onboarding/consents', body)
  return data
}

/** Link to the downloadable PDF copy of a version (sent with the session cookie). */
export function consentDocumentUrl(version: string): string {
  return `${env.apiBaseUrl}/onboarding/consents/document?version=${encodeURIComponent(version)}`
}

import { env } from '@/config/env'
import { apiClient } from '@/lib/api/client'
import type { CollectionAddress as AddressPayload } from '@/features/onboarding/steps/diagnostics/model/types'
import type {
  AddressKind,
  ConsentOverview,
  ContactChange,
  ContactResult,
  NotificationChannels,
  Profile,
  SignedInSession,
} from '../model/types'

/** GET /api/profile (G47). */
export async function getProfile(): Promise<Profile> {
  const { data } = await apiClient.get<Profile>('/profile')
  return data
}

/** PATCH /api/profile/contact: email (needs the password), phone, time zone. */
export async function changeContact(change: ContactChange): Promise<ContactResult> {
  const { data } = await apiClient.patch<ContactResult>('/profile/contact', change)
  return data
}

export async function saveAddress(kind: AddressKind, address: AddressPayload): Promise<Profile> {
  const { data } = await apiClient.put<Profile>(`/profile/addresses/${kind}`, address)
  return data
}

export async function removeAddress(kind: AddressKind): Promise<Profile> {
  const { data } = await apiClient.delete<Profile>(`/profile/addresses/${kind}`)
  return data
}

export async function saveNotifications(channels: NotificationChannels): Promise<Profile> {
  const { data } = await apiClient.put<Profile>('/profile/notifications', channels)
  return data
}

export async function getConsents(): Promise<ConsentOverview> {
  const { data } = await apiClient.get<ConsentOverview>('/profile/consents')
  return data
}

/** Optional consents only; required ones answer 409 CONSENT_REQUIRED. */
export async function setConsent(key: string, accepted: boolean): Promise<ConsentOverview> {
  const { data } = await apiClient.put<ConsentOverview>(`/profile/consents/${encodeURIComponent(key)}`, { accepted })
  return data
}

export async function acceptUpdatedConsents(version: string): Promise<ConsentOverview> {
  const { data } = await apiClient.post<ConsentOverview>('/profile/consents/review', { version })
  return data
}

/** PDF of one consent version (same document as onboarding). */
export const consentPdfUrl = (version: string) =>
  `${env.apiBaseUrl}/onboarding/consents/document?version=${encodeURIComponent(version)}`

export async function getSessions(): Promise<SignedInSession[]> {
  const { data } = await apiClient.get<{ sessions: SignedInSession[] }>('/profile/sessions')
  return data.sessions
}

export async function endSession(sessionId: string): Promise<SignedInSession[]> {
  const { data } = await apiClient.delete<{ sessions: SignedInSession[] }>(`/profile/sessions/${encodeURIComponent(sessionId)}`)
  return data.sessions
}

export async function endOtherSessions(): Promise<SignedInSession[]> {
  const { data } = await apiClient.post<{ sessions: SignedInSession[] }>('/profile/sessions/revoke-others')
  return data.sessions
}

/** Changes the password and signs out every other device. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<SignedInSession[]> {
  const { data } = await apiClient.post<{ sessions: SignedInSession[] }>('/profile/password', { currentPassword, newPassword })
  return data.sessions
}

export async function requestRouteChange(reason: string): Promise<Profile> {
  const { data } = await apiClient.post<Profile>('/profile/route-change', { reason })
  return data
}

export async function cancelRouteChange(): Promise<Profile> {
  const { data } = await apiClient.delete<Profile>('/profile/route-change')
  return data
}

export async function requestExport(): Promise<Profile> {
  const { data } = await apiClient.post<Profile>('/profile/export')
  return data
}

export async function requestClosure(currentPassword: string): Promise<Profile> {
  const { data } = await apiClient.post<Profile>('/profile/closure', { currentPassword, confirmation: 'CLOSE' })
  return data
}

export async function cancelClosure(): Promise<Profile> {
  const { data } = await apiClient.delete<Profile>('/profile/closure')
  return data
}

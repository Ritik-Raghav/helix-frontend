import { apiClient } from '@/lib/api/client'
import type { Schedule, ScheduleDetail } from '../model/types'

const one = (id: string) => `/schedule/${encodeURIComponent(id)}`

/** GET /api/schedule: everything between two instants (cancelled items left out). */
export async function getSchedule(from: Date, to: Date): Promise<Schedule> {
  const { data } = await apiClient.get<Schedule>('/schedule', { params: { from: from.toISOString(), to: to.toISOString() } })
  return data
}

/** GET /api/schedule/:id (G38) */
export async function getScheduleItem(id: string): Promise<ScheduleDetail> {
  const { data } = await apiClient.get<ScheduleDetail>(one(id))
  return data
}

/** POST /api/schedule/:id/acknowledge-change: the guest has seen a schedule change (G40). */
export async function acknowledgeChange(id: string): Promise<ScheduleDetail> {
  const { data } = await apiClient.post<ScheduleDetail>(`${one(id)}/acknowledge-change`)
  return data
}

/** GET /api/schedule/:id/calendar.ics: saved through a local blob (the API is on another origin). */
export async function downloadCalendarFile(id: string, title: string) {
  const { data } = await apiClient.get<Blob>(`${one(id)}/calendar.ics`, { responseType: 'blob' })
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'helixa-appointment'}.ics`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

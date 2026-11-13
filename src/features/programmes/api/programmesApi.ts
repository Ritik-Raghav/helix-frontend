import { apiClient } from '@/lib/api/client'
import type { Plan, ProgrammeDetail, ProgrammeSlug, ProgrammesHub } from '../model/types'

/** GET /api/programmes (G30): both programmes, the plan summary, diagnostics and open tasks. */
export async function getProgrammesHub(): Promise<ProgrammesHub> {
  const { data } = await apiClient.get<ProgrammesHub>('/programmes')
  return data
}

/** GET /api/programmes/:slug (G31 / G32): approved content only. */
export async function getProgramme(slug: ProgrammeSlug): Promise<ProgrammeDetail> {
  const { data } = await apiClient.get<ProgrammeDetail>(`/programmes/${slug}`)
  return data
}

/** GET /api/programmes/plan (G33): `plan` is null until a plan has been approved. */
export async function getPlan(): Promise<Plan | null> {
  const { data } = await apiClient.get<{ plan: Plan | null }>('/programmes/plan')
  return data.plan
}

/** PATCH /api/programmes/plan/tasks/:id: tick or untick a non-clinical task. */
export async function setTaskDone(taskId: string, done: boolean): Promise<Plan | null> {
  const { data } = await apiClient.patch<{ plan: Plan | null }>(`/programmes/plan/tasks/${encodeURIComponent(taskId)}`, { done })
  return data.plan
}

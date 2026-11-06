import { apiClient } from '@/lib/api/client'
import type { DashboardData } from '../model/types'

/** GET /api/dashboard: everything the G13/G14 home cards need (409 until onboarding is complete). */
export async function getDashboard(): Promise<DashboardData> {
  const { data } = await apiClient.get<DashboardData>('/dashboard')
  return data
}

import { apiClient } from '@/lib/api/client'
import type { MetricHistory, RangeDays, RingMetric, RingOverview } from '../model/types'
import { metricSlug } from '../model/metrics'

/** GET /api/ring (G21): connection, device, today's values against the guest's usual range. */
export async function getRingOverview(): Promise<RingOverview> {
  const { data } = await apiClient.get<RingOverview>('/ring')
  return data
}

/** GET /api/ring/metrics/:metric?days= */
export async function getMetricHistory(metric: RingMetric, days: RangeDays): Promise<MetricHistory> {
  const { data } = await apiClient.get<MetricHistory>(`/ring/metrics/${metricSlug(metric)}`, { params: { days } })
  return data
}

/** POST /api/ring/disconnect: stops new data; history is kept (BR-17). */
export async function disconnectRing(): Promise<RingOverview> {
  const { data } = await apiClient.post<RingOverview>('/ring/disconnect')
  return data
}

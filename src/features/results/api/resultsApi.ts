import { apiClient } from '@/lib/api/client'
import type { ReportDetail, ResultsList } from '../model/types'

/** GET /api/results: every report the guest can see (checks the laboratory for new results first). */
export async function getResults(): Promise<ResultsList> {
  const { data } = await apiClient.get<ResultsList>('/results', { timeout: 30_000 })
  return data
}

/** GET /api/results/:reportId: report details and the values copied from it. */
export async function getReport(reportId: string): Promise<ReportDetail> {
  const { data } = await apiClient.get<ReportDetail>(`/results/${encodeURIComponent(reportId)}`)
  return data
}

/**
 * GET /api/results/:reportId/document: the original file, fetched with the session cookie
 * and shown from a local object URL (the API runs on another origin, so it can't be framed directly).
 */
export async function getReportDocument(reportId: string, { download = false } = {}): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/results/${encodeURIComponent(reportId)}/document`, {
    params: download ? { download: 1 } : undefined,
    responseType: 'blob',
    timeout: 30_000,
  })
  return data
}

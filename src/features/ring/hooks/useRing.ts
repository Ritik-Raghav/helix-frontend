import { useRemote } from '@/hooks/useRemote'
import { getMetricHistory, getRingOverview } from '../api/ringApi'
import type { RangeDays, RingMetric } from '../model/types'

export const useRingOverview = () => useRemote(getRingOverview, 'ring', "We couldn't load your ring data.")

export const useMetricHistory = (metric: RingMetric, days: RangeDays) =>
  useRemote(() => getMetricHistory(metric, days), `ring-metric:${metric}|${days}`, "We couldn't load this measure.")

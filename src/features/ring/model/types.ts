export type RingMetric =
  | 'SLEEP_DURATION'
  | 'SLEEP_DEEP'
  | 'SLEEP_LIGHT'
  | 'SLEEP_REM'
  | 'SLEEP_AWAKE'
  | 'SLEEP_SCORE'
  | 'STEPS'
  | 'ACTIVE_MINUTES'
  | 'RESTING_HEART_RATE'
  | 'HRV'
  | 'READINESS'
  | 'TEMPERATURE_DEVIATION'
  | 'RESPIRATORY_RATE'
  | 'SPO2'
  | 'STRESS'

/** Where the guest is with their ring (PRD §10.3 states). */
export type RingState = 'no_order' | 'on_its_way' | 'not_connected' | 'connected' | 'disconnected'

export interface Baseline {
  median: number
  low: number
  high: number
}

export interface TodayMetric {
  metric: RingMetric
  value: number
  unit: string
  /** The day it belongs to (sleep is filed under the morning it ended). */
  date: string
  baseline: Baseline | null
  position: 'below' | 'within' | 'above' | null
}

export interface RingOverview {
  state: RingState
  order: { id: string; status: string; reference: string; size: number | null } | null
  device: { model: string | null; batteryPercent: number | null; charging: boolean } | null
  connection: {
    status: string
    connectedAt: string | null
    lastSyncAt: string | null
    /** fresh < 24 h, stale < 72 h, old after that (PRD §10.3). */
    freshness: 'fresh' | 'stale' | 'old' | 'none'
  } | null
  /** The guest's ring data consent is in place, so the HELIXA team sees it. */
  shared: boolean
  daysWithData: number
  today: TodayMetric[]
}

export interface MetricHistory {
  metric: RingMetric
  unit: string
  days: number
  points: { date: string; value: number }[]
  baseline: Baseline | null
  summary: { average: number; min: number; max: number; latest: number } | null
  source: { name: string; lastSyncAt: string | null }
}

export type RangeDays = 7 | 30 | 90 | 365

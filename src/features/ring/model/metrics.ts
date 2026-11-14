import type { LucideIcon } from 'lucide-react'
import { Activity, BedDouble, Droplets, Footprints, Gauge, HeartPulse, Moon, Thermometer, Waves } from 'lucide-react'
import type { RingMetric } from './types'

interface MetricInfo {
  label: string
  icon: LucideIcon
  /** Plain-language explanation for the detail view (never diagnostic, BR-11). */
  about: string
}

export const METRICS: Partial<Record<RingMetric, MetricInfo>> = {
  SLEEP_DURATION: {
    label: 'Sleep',
    icon: BedDouble,
    about: 'How long you slept, from falling asleep to waking, filed under the morning you woke up. Most adults feel best with seven to nine hours.',
  },
  SLEEP_SCORE: {
    label: 'Sleep score',
    icon: Moon,
    about: 'The ring’s 0–100 summary of a night: length, depth, restlessness and timing together. Trends matter more than a single night.',
  },
  STEPS: {
    label: 'Steps',
    icon: Footprints,
    about: 'Steps counted by the ring across the day. Movement spread through the day matters as much as the total.',
  },
  ACTIVE_MINUTES: {
    label: 'Active time',
    icon: Activity,
    about: 'Minutes of brisk movement or exercise. Health guidance suggests about 150 active minutes a week.',
  },
  RESTING_HEART_RATE: {
    label: 'Resting heart rate',
    icon: HeartPulse,
    about: 'Your lowest steady heart rate overnight. A gradual fall can reflect better fitness; a rise for a few days can follow late meals, alcohol, stress or illness.',
  },
  HRV: {
    label: 'Heart rate variability',
    icon: Waves,
    about: 'The small variation between heartbeats, measured overnight. Higher usually means better recovery. It is very personal, so compare it with your own usual range, not with others.',
  },
  SPO2: {
    label: 'Blood oxygen',
    icon: Droplets,
    about: 'The average oxygen level in your blood overnight. Most people sit between 95% and 100%. The ring is not a medical oximeter.',
  },
  TEMPERATURE_DEVIATION: {
    label: 'Skin temperature',
    icon: Thermometer,
    about: 'How your night-time skin temperature differs from your own usual level. Small shifts follow the menstrual cycle, travel, alcohol or a cold coming on.',
  },
  STRESS: {
    label: 'Stress',
    icon: Gauge,
    about: 'The ring’s 0–100 estimate of physical stress from your heart rhythm. Lower is calmer. Exercise and caffeine raise it briefly.',
  },
}

export const metricSlug = (metric: RingMetric) => metric.toLowerCase().replace(/_/g, '-')

export const metricFromSlug = (slug: string | undefined): RingMetric | null => {
  const metric = slug?.toUpperCase().replace(/-/g, '_') as RingMetric | undefined
  return metric && METRICS[metric] ? metric : null
}

/** Human value: "6 h 37 min", "6,248", "58 bpm", "+0.2 °C", "97%". */
export function formatValue(metric: RingMetric, value: number, unit: string): string {
  if (unit === 'min') {
    const minutes = Math.round(value)
    const hours = Math.floor(minutes / 60)
    return hours ? `${hours} h ${String(minutes % 60).padStart(2, '0')} min` : `${minutes} min`
  }
  if (metric === 'TEMPERATURE_DEVIATION') return `${value > 0 ? '+' : value < 0 ? '−' : '±'}${Math.abs(value).toFixed(1)} °C`
  if (unit === 'steps') return Math.round(value).toLocaleString('en-GB')
  if (unit === '%') return `${Math.round(value)}%`
  if (unit === 'score') return String(Math.round(value))
  return `${Math.round(value)} ${unit}`
}

/** Short value for chart axes. */
export function formatAxis(metric: RingMetric, value: number, unit: string): string {
  if (unit === 'min') return `${(value / 60).toFixed(1)} h`
  if (unit === 'steps') return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(Math.round(value))
  if (metric === 'TEMPERATURE_DEVIATION') return `${value > 0 ? '+' : ''}${value.toFixed(1)}`
  return String(Math.round(value))
}

export const POSITION_TEXT = {
  below: 'Below your usual range',
  within: 'Within your usual range',
  above: 'Above your usual range',
} as const

const relative = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' })

/** "2 hours ago", "yesterday". */
export function timeAgo(iso: string, now = Date.now()) {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const shortFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Calendar dates from the API (YYYY-MM-DD) are read in UTC so they never shift a day. */
export const formatDay = (date: string) => dayFormat.format(new Date(`${date}T12:00:00Z`))
export const formatShortDay = (date: string) => shortFormat.format(new Date(`${date}T12:00:00Z`))

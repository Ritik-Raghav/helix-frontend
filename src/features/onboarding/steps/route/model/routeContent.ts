import {
  BookOpen,
  CalendarDays,
  HeartPulse,
  House,
  Microscope,
  Pill,
  Ship,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import type { GuestRoute } from '@/features/auth/model/types'

/**
 * G04 content (PRD §9 G04, commercial model §5). Both routes always include both
 * programmes: guests are never asked to choose one (BR-02). No prices here.
 */
export interface RouteOption {
  value: GuestRoute
  title: string
  /** Compact label for tight spaces (mobile comparison cells). */
  shortTitle: string
  eyebrow: string
  tagline: string
  description: string
  Icon: LucideIcon
  inclusions: readonly string[]
}

export const ROUTE_OPTIONS: readonly RouteOption[] = [
  {
    value: 'voyage',
    title: 'Voyage Guest',
    shortTitle: 'Voyage',
    eyebrow: 'The complete experience',
    tagline: 'Comprehensive care',
    description: 'Continuing to the HELIXA voyage. Full package included.',
    Icon: Ship,
    inclusions: [
      'Pre-voyage diagnostics (blood test, scan, ring)',
      'Onboard diagnostics and consultations',
      'Personal Health Blueprint™',
      '12 months post-voyage monitoring',
      'Both Cellular Advantage™ and Sacred Vitality™ included',
    ],
  },
  {
    value: 'non-voyage',
    title: 'Non-Voyage Guest',
    shortTitle: 'Non-Voyage',
    eyebrow: 'Care from home',
    tagline: 'Monthly membership',
    description: 'Not continuing to the voyage. Monthly membership.',
    Icon: House,
    inclusions: [
      'Diagnostics (blood test, scan, ring)',
      'Video consultations',
      'Both Cellular Advantage™ and Sacred Vitality™ included',
      'Monthly membership for continuing care',
    ],
  },
]

/** A cell in the comparison: included (with optional detail), absent, or a note. */
export type ComparisonValue =
  | { kind: 'included'; label?: string }
  | { kind: 'absent' }
  | { kind: 'note'; label: string }

export interface ComparisonRow {
  feature: string
  Icon: LucideIcon
  values: Record<GuestRoute, ComparisonValue>
}

const included = (label?: string): ComparisonValue => ({ kind: 'included', label })
const absent: ComparisonValue = { kind: 'absent' }

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  { feature: 'Diagnostics (blood test, scan, ring)', Icon: Microscope, values: { voyage: included(), 'non-voyage': included() } },
  { feature: 'Onboard diagnostics', Icon: Stethoscope, values: { voyage: included(), 'non-voyage': absent } },
  { feature: 'Personal Health Blueprint™', Icon: BookOpen, values: { voyage: included(), 'non-voyage': absent } },
  { feature: 'Post-voyage monitoring', Icon: HeartPulse, values: { voyage: included('12 months'), 'non-voyage': absent } },
  { feature: 'Monthly membership', Icon: CalendarDays, values: { voyage: absent, 'non-voyage': included() } },
  { feature: 'Cellular Advantage™ and Sacred Vitality™', Icon: Sprout, values: { voyage: included('Both'), 'non-voyage': included('Both') } },
  {
    feature: 'Medication',
    Icon: Pill,
    values: { voyage: { kind: 'note', label: 'Charged separately' }, 'non-voyage': { kind: 'note', label: 'Charged separately' } },
  },
]

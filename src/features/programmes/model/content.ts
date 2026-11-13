import type { LucideIcon } from 'lucide-react'
import { Flower2, Stethoscope } from 'lucide-react'
import type { ChipTone } from '@/components/ui/Chip/Chip'
import type { PlanStatus, ProgrammeCode, ProgrammeSlug, ProgrammeStatus } from './types'

interface ProgrammeLook {
  code: ProgrammeCode
  slug: ProgrammeSlug
  title: string
  practitionerType: string
  icon: LucideIcon
  /** Programme colour (DESIGN-SYSTEM §3). */
  tone: 'sage' | 'rose'
  intro: string
}

export const PROGRAMME_LOOK: Record<ProgrammeCode, ProgrammeLook> = {
  CELLULAR_ADVANTAGE: {
    code: 'CELLULAR_ADVANTAGE',
    slug: 'cellular-advantage',
    title: 'Cellular Advantage™',
    practitionerType: 'Medical Doctor',
    icon: Stethoscope,
    tone: 'sage',
    intro: 'Your medical programme: energy, metabolic health, sleep, performance and healthy ageing, led by a HELIXA doctor.',
  },
  SACRED_VITALITY: {
    code: 'SACRED_VITALITY',
    slug: 'sacred-vitality',
    title: 'Sacred Vitality™',
    practitionerType: 'Ayurvedic Practitioner',
    icon: Flower2,
    tone: 'rose',
    intro: 'Your Ayurvedic programme: hormonal health, vitality, confidence and wellbeing, guided by a HELIXA Ayurvedic practitioner.',
  },
}

export const programmeFromSlug = (slug: string | undefined) =>
  Object.values(PROGRAMME_LOOK).find((programme) => programme.slug === slug)

export const PROGRAMME_STATUS: Record<ProgrammeStatus, { tone: ChipTone; label: string; text: string }> = {
  awaiting_review: {
    tone: 'neutral',
    label: 'Awaiting review',
    text: 'Your HELIXA professional prepares your programme after reviewing your results and meeting you.',
  },
  active_plan: { tone: 'success', label: 'Active plan', text: 'Your approved plan is in place.' },
  monitoring: { tone: 'neutral', label: 'Monitoring', text: 'No treatment is needed at the moment. We keep monitoring to support your health.' },
  referred_externally: {
    tone: 'pending',
    label: 'Referred externally',
    text: 'Your HELIXA professional has recommended care with another provider. The details are in your plan.',
  },
}

export const PLAN_STATUS: Record<PlanStatus, { tone: ChipTone; label: string; text: string }> = {
  provisional: {
    tone: 'gold',
    label: 'Provisional',
    text: 'Your final plan follows your onboard assessment and Personal Health Blueprint™.',
  },
  approved: { tone: 'success', label: 'Approved', text: 'Approved by your HELIXA professional.' },
  final: { tone: 'success', label: 'Final', text: 'Your final plan, confirmed with your Personal Health Blueprint™.' },
  superseded: { tone: 'neutral', label: 'Superseded', text: 'A newer version of your plan is available.' },
}

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const dayTime = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const formatDate = (iso: string) => date.format(new Date(iso))
export const formatDayTime = (iso: string) => dayTime.format(new Date(iso))

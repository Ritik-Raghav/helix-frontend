import type { ChipTone } from '@/components/ui/Chip/Chip'
import type { ProgrammeCode, ProgrammeSlug } from './types'

interface ProgrammeInfo {
  code: ProgrammeCode
  slug: ProgrammeSlug
  title: string
  practitionerType: string
  /** The practitioner type inside a sentence: "doctor", "Ayurvedic practitioner". */
  practitionerNoun: string
  /** Programme colour (DESIGN-SYSTEM §3): sage for Cellular Advantage™, rose for Sacred Vitality™. */
  tone: Extract<ChipTone, 'sage' | 'rose'>
  focus: string
}

export const PROGRAMMES: Record<ProgrammeCode, ProgrammeInfo> = {
  CELLULAR_ADVANTAGE: {
    code: 'CELLULAR_ADVANTAGE',
    slug: 'cellular-advantage',
    title: 'Cellular Advantage™',
    practitionerType: 'Medical Doctor',
    practitionerNoun: 'doctor',
    tone: 'sage',
    focus: 'Your results, risks and medical plan with a HELIXA doctor.',
  },
  SACRED_VITALITY: {
    code: 'SACRED_VITALITY',
    slug: 'sacred-vitality',
    title: 'Sacred Vitality™',
    practitionerType: 'Ayurvedic Practitioner',
    practitionerNoun: 'Ayurvedic practitioner',
    tone: 'rose',
    focus: 'Your constitution, routines and nutrition with a HELIXA Ayurvedic practitioner.',
  },
}

export const programmeFromSlug = (slug: string | undefined): ProgrammeInfo | undefined =>
  Object.values(PROGRAMMES).find((programme) => programme.slug === slug)

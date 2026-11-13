import type { ChipTone } from '@/components/ui/Chip/Chip'
import type { ScheduleGroup, ScheduleItem } from './types'

export const GROUP_LABELS: Record<ScheduleGroup, string> = {
  diagnostic: 'Diagnostic',
  consultation: 'Consultation',
  therapy: 'Therapy',
  reminder: 'Reminder',
  voyage: 'Voyage',
  excursion: 'Excursion',
}

/** Filters shown to the guest: Voyage and Excursion only on the Voyage route (PRD G37). */
export const groupsFor = (route: 'voyage' | 'non-voyage' | null): ScheduleGroup[] =>
  route === 'voyage'
    ? ['diagnostic', 'consultation', 'therapy', 'voyage', 'excursion', 'reminder']
    : ['diagnostic', 'consultation', 'therapy', 'reminder']

/** Colour key for an item: consultations take their programme's colour (DESIGN-SYSTEM §3). */
export type ItemTone = 'teal' | 'sage' | 'rose' | 'gold' | 'neutral'

export function toneOf(item: Pick<ScheduleItem, 'group' | 'programme'>): ItemTone {
  if (item.group === 'consultation') return item.programme === 'SACRED_VITALITY' ? 'rose' : 'sage'
  if (item.group === 'diagnostic') return 'teal'
  if (item.group === 'therapy') return 'rose'
  if (item.group === 'voyage' || item.group === 'excursion') return 'gold'
  return 'neutral'
}

export const GROUP_TONES: Record<ScheduleGroup, ItemTone> = {
  diagnostic: 'teal',
  consultation: 'sage',
  therapy: 'rose',
  reminder: 'neutral',
  voyage: 'gold',
  excursion: 'gold',
}

const STATUS: Record<string, { label: string; tone: ChipTone }> = {
  requested: { label: 'Requested', tone: 'pending' },
  pending: { label: 'Pending', tone: 'pending' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  en_route: { label: 'On the way', tone: 'gold' },
  in_progress: { label: 'In progress', tone: 'gold' },
  completed: { label: 'Completed', tone: 'neutral' },
  missed: { label: 'Missed', tone: 'pending' },
  reschedule_requested: { label: 'Change requested', tone: 'pending' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const statusOf = (status: string) => STATUS[status] ?? { label: status.replace(/_/g, ' '), tone: 'neutral' as ChipTone }

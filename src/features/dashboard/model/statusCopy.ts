import type { ChipTone } from '@/components/ui/Chip/Chip'
import { formatWhen } from '@/features/consultations/model/format'
import type { DashboardData } from './types'

export interface StatusCopy {
  tone: ChipTone
  chip: string
  headline: string
  text: string
}

/** Blood test order states (PRD §12.1) in plain words. */
export function bloodTestCopy(
  order: Pick<NonNullable<DashboardData['diagnostics']['bloodTest']>, 'status' | 'reportId'> | null,
): StatusCopy {
  switch (order?.status) {
    case undefined:
    case 'draft':
      return { tone: 'neutral', chip: 'Not requested', headline: 'Not yet requested', text: 'Your blood test has not been sent to the laboratory yet.' }
    case 'ordered':
      return { tone: 'pending', chip: 'Ordered', headline: 'Sent to the laboratory', text: 'Your kit is being prepared and will be posted to you shortly.' }
    case 'kit_dispatched':
      return { tone: 'pending', chip: 'On its way', headline: 'Kit dispatched', text: 'Your kit is on its way. Awaiting delivery.' }
    case 'kit_delivered':
      return { tone: 'pending', chip: 'Delivered', headline: 'Kit delivered', text: 'Take your sample when it suits you, following the preparation advice.' }
    case 'collection_booked':
      return { tone: 'pending', chip: 'Visit booked', headline: 'Collection booked', text: 'Your collection appointment is confirmed.' }
    case 'sample_collected':
      return { tone: 'pending', chip: 'Sample taken', headline: 'Sample taken', text: 'Your sample is on its way to the laboratory.' }
    case 'lab_received':
      return { tone: 'pending', chip: 'At the laboratory', headline: 'Sample received', text: 'The laboratory has your sample.' }
    case 'analysing':
      return { tone: 'pending', chip: 'Analysing', headline: 'Being analysed', text: 'The laboratory is analysing your sample.' }
    case 'result_received':
      return order.reportId
        ? { tone: 'success', chip: 'Results in', headline: 'Results received', text: 'Your original laboratory report is ready to view.' }
        : { tone: 'success', chip: 'Results in', headline: 'Results released', text: 'The laboratory has released your results. They will appear in Results shortly.' }
    case 'action_required':
      return { tone: 'urgent', chip: 'Action needed', headline: 'Something needs your attention', text: 'Please check your messages from the HELIXA team.' }
    case 'cancelled':
      return { tone: 'neutral', chip: 'Cancelled', headline: 'Order cancelled', text: 'This blood test was cancelled.' }
    default:
      return { tone: 'pending', chip: 'In progress', headline: 'In progress', text: 'Your blood test is under way.' }
  }
}

/** Ring order states (PRD §12.4). */
export function ringCopy(
  order: Pick<NonNullable<DashboardData['diagnostics']['ring']>, 'status' | 'size' | 'sizingKit'> | null,
): StatusCopy {
  const sizeLine = order?.sizingKit ? 'A sizing kit comes first, then your ring.' : order?.size ? `Size ${order.size}.` : ''
  switch (order?.status) {
    case undefined:
    case 'draft':
      return { tone: 'neutral', chip: 'Not ordered', headline: 'Not yet ordered', text: 'Choose your size to order your ring.' }
    case 'ordered':
    case 'processing':
      return { tone: 'pending', chip: 'Being prepared', headline: 'Order received', text: `The HELIXA team is preparing it for dispatch. ${sizeLine}`.trim() }
    case 'dispatched':
      return { tone: 'pending', chip: 'On its way', headline: 'Ring dispatched', text: 'Your ring is on its way to you.' }
    case 'delivered':
      return { tone: 'success', chip: 'Delivered', headline: 'Ring delivered', text: 'Connect it to your account to start seeing your data.' }
    case 'connected':
      return { tone: 'success', chip: 'Connected', headline: 'Monitoring', text: 'Your ring data is flowing into your HELIXA record.' }
    case 'returned':
      return { tone: 'urgent', chip: 'Returned', headline: 'Ring returned', text: 'Your ring came back to us. The HELIXA team will be in touch to arrange delivery.' }
    case 'replacement':
      return { tone: 'pending', chip: 'Replacement', headline: 'Replacement on its way', text: 'The HELIXA team is preparing a replacement ring for you.' }
    case 'cancelled':
      return { tone: 'neutral', chip: 'Cancelled', headline: 'Order cancelled', text: 'This ring order was cancelled.' }
    default:
      return { tone: 'pending', chip: 'In progress', headline: 'In progress', text: sizeLine || 'Your ring order is under way.' }
  }
}

/** Scans are arranged after registration; there is no scan order yet. */
export const SCAN_COPY: StatusCopy = {
  tone: 'neutral',
  chip: 'To be arranged',
  headline: 'Scan appointment',
  text: 'We will be in touch to arrange your scan at a partner clinic convenient for you.',
}

export function reviewCopy(status: DashboardData['review']['status']): StatusCopy {
  switch (status) {
    case 'review_in_progress':
      return { tone: 'pending', chip: 'In progress', headline: 'Review in progress', text: 'Your results have arrived and your HELIXA professionals are reviewing them.' }
    case 'reviewed':
      return { tone: 'success', chip: 'Reviewed', headline: 'Review complete', text: 'Your approved explanation is ready in Results.' }
    default:
      return { tone: 'neutral', chip: 'Not started', headline: 'Awaiting results', text: 'Your HELIXA professionals begin their review once your results arrive.' }
  }
}

export const PROGRAMME_STATUS: Record<string, { tone: ChipTone; label: string }> = {
  awaiting_review: { tone: 'neutral', label: 'Awaiting review' },
  active_plan: { tone: 'success', label: 'Active plan' },
  monitoring: { tone: 'neutral', label: 'Monitoring' },
  referred_externally: { tone: 'pending', label: 'Referred externally' },
}

const CONSULTATION_PROGRAMME: Record<string, string> = {
  'cellular-advantage': 'Cellular Advantage™',
  'sacred-vitality': 'Sacred Vitality™',
}

/** The next consultation, or a prompt to book one. `now` decides whether it is open to join. */
export function consultationCopy(consultations: DashboardData['consultations'], now: number): StatusCopy {
  const next = consultations.next
  if (!next) {
    return {
      tone: 'pending',
      chip: 'To book',
      headline: 'Book your consultations',
      text: 'Choose times for your two private video consultations: a HELIXA doctor and an Ayurvedic practitioner.',
    }
  }
  const open = now >= new Date(next.joinOpensAt).getTime()
  const programme = CONSULTATION_PROGRAMME[next.programme] ?? 'Consultation'
  return {
    tone: open ? 'gold' : 'success',
    chip: open ? 'Open now' : 'Booked',
    headline: formatWhen(next.startsAt),
    text: `${programme}${next.practitionerName ? ` with ${next.practitionerName}` : ''}${
      consultations.upcoming > 1 ? `. ${consultations.upcoming - 1} more booked.` : '.'
    }`,
  }
}

import type { ChipTone } from '@/components/ui/Chip/Chip'
import type { GuestRoute } from '@/features/auth/model/types'
import type { ReportPhase, ReviewStatus } from './types'

export const REVIEW_STATUS: Record<ReviewStatus, { tone: ChipTone; label: string }> = {
  uploaded: { tone: 'neutral', label: 'Received' },
  review_in_progress: { tone: 'pending', label: 'Review in progress' },
  reviewed: { tone: 'success', label: 'Reviewed' },
}

export type PhaseFilter = 'all' | ReportPhase

/** G22 filter tabs. Onboard results only exist for Voyage guests. */
export function phaseFilters(route: GuestRoute | null): { value: PhaseFilter; label: string }[] {
  return route === 'voyage'
    ? [
        { value: 'all', label: 'All' },
        { value: 'pre_voyage', label: 'Pre-voyage' },
        { value: 'onboard', label: 'Onboard' },
        { value: 'follow_up', label: 'Follow-up' },
      ]
    : [
        { value: 'all', label: 'All' },
        { value: 'pre_voyage', label: 'Diagnostics' },
        { value: 'follow_up', label: 'Follow-up' },
      ]
}

export const REPORT_TYPE_LABEL: Record<string, string> = {
  blood: 'Blood test report',
  scan: 'Scan report',
  onboard: 'Onboard report',
  ring_summary: 'Ring summary',
  other: 'Report',
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const formatDate = (isoDate: string | null) => (isoDate ? dateFormat.format(new Date(isoDate)) : null)

import type { ChipTone } from '@/components/ui/Chip/Chip'
import type { ConsultationStatus, ConsultationSummary } from './types'

interface StatusChip {
  tone: ChipTone
  label: string
  pulse?: boolean
}

const CHIPS: Record<ConsultationStatus, StatusChip> = {
  PENDING: { tone: 'pending', label: 'To be booked' },
  BOOKED: { tone: 'success', label: 'Booked' },
  WAITING_ROOM: { tone: 'gold', label: 'Waiting room', pulse: true },
  IN_PROGRESS: { tone: 'gold', label: 'In progress', pulse: true },
  PRACTITIONER_DELAYED: { tone: 'pending', label: 'Practitioner delayed' },
  COMPLETED: { tone: 'neutral', label: 'Completed' },
  MISSED: { tone: 'pending', label: 'Missed' },
  DECLINED: { tone: 'neutral', label: 'Declined' },
  CANCELLED: { tone: 'neutral', label: 'Cancelled' },
}

const ACTIVE: ConsultationStatus[] = ['BOOKED', 'WAITING_ROOM', 'IN_PROGRESS', 'PRACTITIONER_DELAYED']

export const isActive = (consultation: Pick<ConsultationSummary, 'status'>) => ACTIVE.includes(consultation.status)

/** Whether the guest can enter the visit now (checked against the ticking clock, not the load time). */
export const isJoinOpen = (consultation: Pick<ConsultationSummary, 'status' | 'join'>, now: number) =>
  isActive(consultation) &&
  now >= new Date(consultation.join.opensAt).getTime() &&
  now <= new Date(consultation.join.closesAt).getTime()

export function statusChip(consultation: Pick<ConsultationSummary, 'status' | 'join'>, now: number): StatusChip {
  if (consultation.status === 'BOOKED' && isJoinOpen(consultation, now)) {
    return { tone: 'gold', label: 'Ready to join', pulse: true }
  }
  return CHIPS[consultation.status]
}

/** One plain sentence about where a consultation stands. */
export function statusText(consultation: ConsultationSummary, now: number): string {
  switch (consultation.status) {
    case 'BOOKED':
      return isJoinOpen(consultation, now)
        ? 'Your consultation is open. Join when you are ready.'
        : 'You can join from 10 minutes before the start.'
    case 'WAITING_ROOM':
      return 'You are in the waiting room. Your practitioner will admit you shortly.'
    case 'IN_PROGRESS':
      return 'Your consultation is under way.'
    case 'PRACTITIONER_DELAYED':
      return 'Your practitioner is running a little late. Please stay in the waiting room.'
    case 'COMPLETED':
      return 'Your notes are shared here once your practitioner has approved them.'
    case 'MISSED':
      return consultation.missedBy === 'practitioner'
        ? "We're sorry: your practitioner wasn't able to join. Please choose a new time; the Concierge Desk will also be in touch."
        : 'This consultation was missed. You can book a new time whenever suits you.'
    case 'CANCELLED':
      return 'This consultation was cancelled.'
    case 'DECLINED':
      return 'This consultation was declined.'
    default:
      return 'Choose a time that suits you.'
  }
}

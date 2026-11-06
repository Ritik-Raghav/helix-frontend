import type { CollectionAddress, CollectionMethod } from '@/features/onboarding/steps/diagnostics/model/types'

export type StepState = 'done' | 'current' | 'upcoming'

export interface TimelineStep {
  /** PRD §12.1 status, e.g. "kit_dispatched". */
  status: string
  label: string
  state: StepState
  /** When the step happened (ISO), if known. */
  at: string | null
}

export interface BloodTestTracking {
  order: {
    id: string
    reference: string
    status: string
    panelName: string
    laboratory: string | null
    labOrderNumber: string | null
    kitId: string | null
    orderedAt: string | null
    kitReceivedAt: string | null
    address: CollectionAddress | null
    tracking: { carrier: string; url: string } | null
  }
  collection: CollectionMethod
  /** The phlebotomy appointment, once the laboratory has booked one. */
  appointment: {
    status: string
    title: string
    startsAt: string
    timezone: string
    location: string | null
    address: string | null
    preparation: string[]
  } | null
  timeline: TimelineStep[]
  canConfirmKitReceipt: boolean
  resultAvailable: boolean
  /** The imported original report, once the laboratory has released results. */
  reportId: string | null
  actionRequired: boolean
  preparation: string[]
  medicalGuidance: string | null
  /** False when the laboratory couldn't be reached, so the page may be slightly behind. */
  lab: { reachable: boolean }
}

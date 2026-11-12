import type { LucideIcon } from 'lucide-react'
import { Droplet, FlaskConical, HousePlus, Mail, PackageOpen, ShieldCheck } from 'lucide-react'
import type { CollectionMethod, TimeSlot } from './types'

export interface JourneyStep {
  icon: LucideIcon
  title: string
  text: string
}

/** "How it works" for each way of collecting the sample. */
export const JOURNEY: Record<CollectionMethod, readonly JourneyStep[]> = {
  self: [
    { icon: PackageOpen, title: 'Kit delivered', text: 'Sent to your address' },
    { icon: Droplet, title: 'Finger-prick sample', text: 'Taken at home, in minutes' },
    { icon: Mail, title: 'Posted back', text: 'Returned to the laboratory' },
    { icon: FlaskConical, title: 'Laboratory analysis', text: 'Processed by the laboratory' },
    { icon: ShieldCheck, title: 'Reviewed results', text: 'In your HELIXA record' },
  ],
  home_visit: [
    { icon: PackageOpen, title: 'Kit delivered', text: 'Sent to your address' },
    { icon: HousePlus, title: 'Phlebotomist visit', text: 'At a time that suits you' },
    { icon: Droplet, title: 'Sample collected', text: 'A gentle venous draw' },
    { icon: FlaskConical, title: 'Laboratory analysis', text: 'Processed by the laboratory' },
    { icon: ShieldCheck, title: 'Reviewed results', text: 'In your HELIXA record' },
  ],
}

export const COLLECTION_COPY: Record<
  CollectionMethod,
  { intro: string; addressTitle: string; addressHint: string; notesLabel: string; notesPlaceholder: string }
> = {
  self: {
    intro:
      'The laboratory sends a finger-prick kit to your door. You take a small sample at home and post it back, and your results come to your HELIXA record.',
    addressTitle: 'Delivery address',
    addressHint: 'Where the laboratory should send your kit.',
    notesLabel: 'Delivery notes',
    notesPlaceholder: 'e.g. Leave with the concierge on the ground floor',
  },
  home_visit: {
    intro:
      'The laboratory sends your kit and arranges a phlebotomist to collect your sample at home, at a time that suits you.',
    addressTitle: 'Collection address',
    addressHint: 'Where the phlebotomist should visit.',
    notesLabel: 'Access notes',
    notesPlaceholder: 'e.g. Ring the buzzer for the third floor',
  },
}

export const TIME_SLOT_OPTIONS: readonly { value: TimeSlot; label: string }[] = [
  { value: 'morning', label: 'Morning · 7–10 am' },
  { value: 'midday', label: 'Midday · 10 am–1 pm' },
  { value: 'afternoon', label: 'Afternoon · 1–4 pm' },
]

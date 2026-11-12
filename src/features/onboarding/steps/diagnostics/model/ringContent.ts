import type { LucideIcon } from 'lucide-react'
import { Activity, Droplets, Footprints, HeartPulse, Home, Link2, LineChart, Moon, PackageOpen, Thermometer } from 'lucide-react'
import type { JourneyStep } from './content'

export const RING_NAME = 'HELIXA Monitoring Ring'

/** What the ring measures (supported by the ring's firmware). */
export const RING_MONITORS: readonly { icon: LucideIcon; label: string; text: string }[] = [
  { icon: Moon, label: 'Sleep', text: 'Duration and stages through the night' },
  { icon: Footprints, label: 'Activity', text: 'Steps, movement and active time' },
  { icon: HeartPulse, label: 'Resting heart rate', text: 'Measured regularly, day and night' },
  { icon: Activity, label: 'Heart rate variability', text: 'A marker of recovery and stress' },
  { icon: Droplets, label: 'Blood oxygen', text: 'Overnight oxygen saturation' },
  { icon: Thermometer, label: 'Skin temperature', text: 'Changes from your usual baseline' },
]

export const RING_JOURNEY: readonly JourneyStep[] = [
  { icon: PackageOpen, title: 'Dispatched', text: 'Sent by the HELIXA team' },
  { icon: Home, title: 'Delivered', text: 'To your chosen address' },
  { icon: Link2, title: 'Connected', text: 'Paired with your account' },
  { icon: LineChart, title: 'Your data', text: 'Trends in your HELIXA record' },
]

/** General fitting advice; vendor sizing details are still to be confirmed (PRD Q-13). */
export const SIZING_TIPS: readonly string[] = [
  'Choose the finger you would like to wear it on. Many people find the non-dominant hand most comfortable for day and night wear.',
  'The ring should feel snug, but still slide over your knuckle with a little resistance.',
  'Fingers are slightly larger in the evening and in warm weather, so that is a good time to check your fit.',
  'If you are between sizes or unsure, choose "I don\'t know my size". We send a sizing kit first, and your ring follows once you have told us your size.',
]

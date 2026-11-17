import {
  Bell,
  CalendarDays,
  CreditCard,
  FileText,
  FlaskConical,
  Headset,
  type LucideIcon,
  MessageSquare,
  Pill,
  ShieldAlert,
  Ship,
  Sprout,
  Stethoscope,
  Truck,
  UserRound,
  Users,
  Watch,
} from 'lucide-react'
import type { NotificationCategory, TopicKey } from './types'

export const TOPIC_ICONS: Record<TopicKey, LucideIcon> = {
  CARE_TEAM: Users,
  MEDICAL_DOCTOR: Stethoscope,
  AYURVEDIC_PRACTITIONER: Sprout,
  VOYAGE_SUPPORT: Ship,
  BILLING: CreditCard,
  GENERAL: Headset,
}

/** Programme colours only on programme content (DESIGN-SYSTEM §3). */
export const TOPIC_TONE: Partial<Record<TopicKey, 'sage' | 'rose'>> = {
  MEDICAL_DOCTOR: 'sage',
  AYURVEDIC_PRACTITIONER: 'rose',
}

export const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  ACCOUNT: UserRound,
  APPOINTMENTS: CalendarDays,
  ORDERS: Truck,
  RESULTS: FileText,
  FINDINGS: ShieldAlert,
  MESSAGES: MessageSquare,
  MEDICATION: Pill,
  SCHEDULE_CHANGES: CalendarDays,
  RING: Watch,
  BILLING: CreditCard,
  CONSENT: FlaskConical,
  MARKETING: Bell,
}

export const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  ACCOUNT: 'Account',
  APPOINTMENTS: 'Appointments',
  ORDERS: 'Orders',
  RESULTS: 'Results',
  FINDINGS: 'Important',
  MESSAGES: 'Messages',
  MEDICATION: 'Medication',
  SCHEDULE_CHANGES: 'Schedule',
  RING: 'Monitoring ring',
  BILLING: 'Billing',
  CONSENT: 'Consent',
  MARKETING: 'News',
}

export const REPLY_TIME = 'Typical reply within 1 working day.'

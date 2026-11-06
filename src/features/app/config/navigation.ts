import type { LucideIcon } from 'lucide-react'
import { CalendarDays, FileText, House, MessageSquare, Package, Sprout, UserRound, Video, Watch } from 'lucide-react'
import { ROUTES } from '@/config/routes'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
}

/** Primary sections (PRD §7.1): sidebar on desktop, bottom bar on phones and tablets. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { label: 'Home', path: ROUTES.dashboard, icon: House },
  { label: 'Schedule', path: ROUTES.schedule, icon: CalendarDays },
  { label: 'Results', path: ROUTES.results, icon: FileText },
  { label: 'Programmes', path: ROUTES.programmes, icon: Sprout },
]

/** Everything else ("More" on phones). */
export const SECONDARY_NAV: readonly NavItem[] = [
  { label: 'Orders', path: ROUTES.orders, icon: Package },
  { label: 'Consultations', path: ROUTES.consultations, icon: Video },
  { label: 'Monitoring ring', path: ROUTES.ring, icon: Watch },
  { label: 'Messages', path: ROUTES.messages, icon: MessageSquare },
  { label: 'Profile', path: ROUTES.profile, icon: UserRound },
]

const ALL_NAV = [...PRIMARY_NAV, ...SECONDARY_NAV]

/** The nav item a path belongs to (for the page title and active states). */
export function navItemFor(pathname: string): NavItem | undefined {
  return ALL_NAV.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
}

export const routeLabel = (route: 'voyage' | 'non-voyage' | null) =>
  route === 'voyage' ? 'Voyage guest' : route === 'non-voyage' ? 'Non-Voyage guest' : null

import { Anchor, House } from 'lucide-react'
import type { GuestRoute } from '@/features/auth/model/types'
import { routeLabel } from '../../config/navigation'
import styles from './RouteBadge.module.css'

/** Gold-outline badge naming the guest's route (Voyage / Non-Voyage). */
export function RouteBadge({ route }: { route: GuestRoute | null }) {
  const label = routeLabel(route)
  if (!label) return null
  const Icon = route === 'voyage' ? Anchor : House
  return (
    <span className={styles.badge}>
      <Icon size={13} strokeWidth={1.8} aria-hidden />
      {label}
    </span>
  )
}

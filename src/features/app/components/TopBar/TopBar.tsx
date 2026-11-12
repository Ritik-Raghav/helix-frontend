import { Link, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { useScrolled } from '@/hooks/useScrolled'
import { navItemFor } from '../../config/navigation'
import { useAppSession } from '../../session/useAppSession'
import { AccountMenu } from '../AccountMenu/AccountMenu'
import { RouteBadge } from '../RouteBadge/RouteBadge'
import styles from './TopBar.module.css'

/** Sticky header: section title (desktop) or lock-up (mobile), route badge, messages and account. */
export function TopBar() {
  const { pathname } = useLocation()
  const { user, signOut } = useAppSession()
  const scrolled = useScrolled()
  const section = navItemFor(pathname)

  return (
    <header className={styles.bar} data-scrolled={scrolled || undefined}>
      <Link to={ROUTES.dashboard} className={styles.lockup} aria-label="HELIXA home">
        <HelixaEmblem />
        <Wordmark size="sm" />
      </Link>
      <p className={styles.title}>{section?.label ?? 'HELIXA'}</p>

      <div className={styles.actions}>
        <span className={styles.badge}>
          <RouteBadge route={user.route} />
        </span>
        <Link to={ROUTES.messages} className={styles.iconButton} aria-label="Messages and notifications">
          <Bell size={18} strokeWidth={1.6} aria-hidden />
        </Link>
        <AccountMenu fullName={user.fullName} email={user.email} onSignOut={() => void signOut()} />
      </div>
    </header>
  )
}

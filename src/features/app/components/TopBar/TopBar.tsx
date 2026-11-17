import { Link, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { useScrolled } from '@/hooks/useScrolled'
import { useUnreadCounts } from '@/features/messages/hooks/useUnreadCounts'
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
  const unread = useUnreadCounts()
  const total = unread.messages + unread.notifications
  const bellLabel = total ? `Messages and notifications, ${total} unread` : 'Messages and notifications'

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
        <Link
          to={unread.messages || !unread.notifications ? ROUTES.messages : ROUTES.notifications}
          className={styles.iconButton}
          aria-label={bellLabel}
        >
          <Bell size={18} strokeWidth={1.6} aria-hidden />
          {total > 0 && (
            <span className={styles.count} aria-hidden>
              {total > 9 ? '9+' : total}
            </span>
          )}
        </Link>
        <AccountMenu fullName={user.fullName} email={user.email} onSignOut={() => void signOut()} />
      </div>
    </header>
  )
}

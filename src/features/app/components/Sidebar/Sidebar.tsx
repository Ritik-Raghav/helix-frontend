import { motion } from 'motion/react'
import { Link, NavLink } from 'react-router-dom'
import { LifeBuoy } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { transitions } from '@/lib/motion'
import { PRIMARY_NAV, SECONDARY_NAV, type NavItem } from '../../config/navigation'
import styles from './Sidebar.module.css'

function SidebarLink({ item }: { item: NavItem }) {
  const { icon: Icon } = item
  return (
    <li>
      <NavLink to={item.path} className={styles.link}>
        {({ isActive }) => (
          <>
            {isActive && <motion.span layoutId="sidebar-active" className={styles.pill} transition={transitions.quick} />}
            <Icon size={18} strokeWidth={1.6} className={styles.icon} aria-hidden />
            <span className={styles.label}>{item.label}</span>
          </>
        )}
      </NavLink>
    </li>
  )
}

/** Desktop navigation (from 1024px): emblem lock-up, primary and secondary sections, support. */
export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <Link to={ROUTES.dashboard} className={styles.lockup} aria-label="HELIXA home">
        <HelixaEmblem />
        <Wordmark size="sm" />
      </Link>

      <nav className={styles.nav} aria-label="Main">
        <ul className={styles.list}>
          {PRIMARY_NAV.map((item) => (
            <SidebarLink key={item.path} item={item} />
          ))}
        </ul>

        <p className={styles.groupLabel}>Your care</p>
        <ul className={styles.list}>
          {SECONDARY_NAV.map((item) => (
            <SidebarLink key={item.path} item={item} />
          ))}
        </ul>
      </nav>

      <div className={styles.footer}>
        <Link to={ROUTES.support} className={styles.support}>
          <LifeBuoy size={16} strokeWidth={1.6} aria-hidden />
          Concierge Desk
        </Link>
        <p className={styles.note}>
          HELIXA does not provide emergency care. In an emergency, call your local emergency number.
        </p>
      </div>
    </aside>
  )
}

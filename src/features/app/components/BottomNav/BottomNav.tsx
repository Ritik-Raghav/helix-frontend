import { NavLink, useLocation } from 'react-router-dom'
import { Ellipsis } from 'lucide-react'
import { PRIMARY_NAV, SECONDARY_NAV } from '../../config/navigation'
import styles from './BottomNav.module.css'

interface BottomNavProps {
  moreOpen: boolean
  onMore: () => void
}

/** Phones and tablets (below 1024px): the four primary sections plus "More". */
export function BottomNav({ moreOpen, onMore }: BottomNavProps) {
  const { pathname } = useLocation()
  const inMore = SECONDARY_NAV.some((item) => pathname.startsWith(item.path))

  return (
    <nav className={styles.bar} aria-label="Main">
      <ul className={styles.list}>
        {PRIMARY_NAV.map(({ label, path, icon: Icon }) => (
          <li key={path}>
            <NavLink to={path} className={styles.item}>
              <Icon size={20} strokeWidth={1.6} aria-hidden />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={styles.item}
            data-active={inMore || moreOpen || undefined}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            onClick={onMore}
          >
            <Ellipsis size={20} strokeWidth={1.6} aria-hidden />
            <span>More</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}

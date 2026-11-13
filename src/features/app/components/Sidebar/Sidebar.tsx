import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link, NavLink, useLocation, useNavigation } from 'react-router-dom'
import { LifeBuoy } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { navItemFor, PRIMARY_NAV, SECONDARY_NAV, type NavItem } from '../../config/navigation'
import styles from './Sidebar.module.css'

function SidebarLink({ item, current }: { item: NavItem; current: boolean }) {
  const { icon: Icon } = item
  return (
    <li>
      <NavLink to={item.path} className={styles.link} data-current={current || undefined}>
        <Icon size={18} strokeWidth={1.6} className={styles.icon} aria-hidden />
        <span className={styles.label}>{item.label}</span>
      </NavLink>
    </li>
  )
}

type PillStyle = CSSProperties & { '--pill-y'?: string }

/**
 * The teal pill behind the current section. It is one element that glides with a CSS transform transition,
 * which the browser runs off the main thread, so it stays smooth while the next page loads and renders.
 * It moves as soon as a link is clicked (the pending location), not after the page has loaded.
 */
function useActivePill(navRef: RefObject<HTMLElement | null>, path: string | undefined) {
  const [style, setStyle] = useState<PillStyle | null>(null)
  const [ready, setReady] = useState(false)
  const placed = useRef(false)

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const place = () => {
      const link = path ? nav.querySelector<HTMLElement>(`a[href="${path}"]`) : null
      if (!link) return setStyle(null)
      const navBox = nav.getBoundingClientRect()
      const box = link.getBoundingClientRect()
      // The first placement jumps into position; every later one glides (the transition is switched on with it).
      if (placed.current) setReady(true)
      placed.current = true
      setStyle({ '--pill-y': `${box.top - navBox.top}px`, height: box.height, width: box.width, left: box.left - navBox.left })
    }
    place()
    // Re-measure whenever anything inside the menu changes size (late web fonts, zoom, window resize).
    const observer = new ResizeObserver(place)
    observer.observe(nav)
    for (const child of nav.children) observer.observe(child)
    let active = true
    void document.fonts?.ready.then(() => active && place())
    return () => {
      active = false
      observer.disconnect()
    }
  }, [navRef, path])

  return { style, ready }
}

/** Desktop navigation (from 1024px): emblem lock-up, primary and secondary sections, support. */
export function Sidebar() {
  const location = useLocation()
  const navigation = useNavigation()
  const navRef = useRef<HTMLElement>(null)
  const target = navItemFor(navigation.location?.pathname ?? location.pathname)?.path
  const pill = useActivePill(navRef, target)

  return (
    <aside className={styles.sidebar}>
      <Link to={ROUTES.dashboard} className={styles.lockup} aria-label="HELIXA home">
        <HelixaEmblem />
        <Wordmark size="sm" />
      </Link>

      <nav ref={navRef} className={styles.nav} aria-label="Main">
        <span
          className={styles.pill}
          data-ready={pill.ready || undefined}
          style={pill.style ?? { opacity: 0 }}
          aria-hidden
        />
        <ul className={styles.list}>
          {PRIMARY_NAV.map((item) => (
            <SidebarLink key={item.path} item={item} current={item.path === target} />
          ))}
        </ul>

        <p className={styles.groupLabel}>Your care</p>
        <ul className={styles.list}>
          {SECONDARY_NAV.map((item) => (
            <SidebarLink key={item.path} item={item} current={item.path === target} />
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

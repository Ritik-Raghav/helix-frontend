import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink } from 'react-router-dom'
import { LifeBuoy, LogOut, X } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { EASE_OUT } from '@/lib/motion'
import { SECONDARY_NAV } from '../../config/navigation'
import { useAppSession } from '../../session/useAppSession'
import { RouteBadge } from '../RouteBadge/RouteBadge'
import styles from './MoreSheet.module.css'

interface MoreSheetProps {
  open: boolean
  onClose: () => void
}

/** Bottom sheet with the secondary sections, support and sign-out (phones and tablets). */
export function MoreSheet({ open, onClose }: MoreSheetProps) {
  const { user, signOut } = useAppSession()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className={styles.root}>
          <motion.div
            className={styles.backdrop}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="More"
            className={styles.sheet}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            <div className={styles.header}>
              <div>
                <p className={styles.name}>{user.fullName}</p>
                <RouteBadge route={user.route} />
              </div>
              <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
                <X size={18} strokeWidth={1.8} aria-hidden />
              </button>
            </div>

            <nav aria-label="More sections">
              <ul className={styles.list}>
                {SECONDARY_NAV.map(({ label, path, icon: Icon }) => (
                  <li key={path}>
                    <NavLink to={path} className={styles.item} onClick={onClose}>
                      <Icon size={18} strokeWidth={1.6} aria-hidden />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.footer}>
              <Link to={ROUTES.support} className={styles.item} onClick={onClose}>
                <LifeBuoy size={18} strokeWidth={1.6} aria-hidden />
                Concierge Desk
              </Link>
              <button type="button" className={styles.item} onClick={() => void signOut()}>
                <LogOut size={18} strokeWidth={1.6} aria-hidden />
                Sign out
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

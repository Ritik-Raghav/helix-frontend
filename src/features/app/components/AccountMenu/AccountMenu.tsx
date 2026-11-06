import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { LogOut, UserRound } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { transitions } from '@/lib/motion'
import styles from './AccountMenu.module.css'

const initialsOf = (fullName: string) =>
  fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

interface AccountMenuProps {
  fullName: string
  email: string
  onSignOut: () => void
}

/** Avatar button with Profile and Sign out. Closes on outside click and Escape. */
export function AccountMenu({ fullName, email, onSignOut }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={styles.avatar}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${fullName}`}
        onClick={() => setOpen((value) => !value)}
      >
        {initialsOf(fullName)}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            className={styles.menu}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={transitions.quick}
          >
            <div className={styles.identity}>
              <p className={styles.name}>{fullName}</p>
              <p className={styles.email}>{email}</p>
            </div>
            <Link to={ROUTES.profile} role="menuitem" className={styles.item} onClick={() => setOpen(false)}>
              <UserRound size={16} strokeWidth={1.7} aria-hidden />
              Profile
            </Link>
            <button type="button" role="menuitem" className={styles.item} onClick={onSignOut}>
              <LogOut size={16} strokeWidth={1.7} aria-hidden />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

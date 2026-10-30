import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronRight, Lock } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { LegalFooter } from '@/components/layout/LegalFooter'
import styles from './AuthSplitLayout.module.css'

interface AuthSplitLayoutProps {
  /** Editorial visual shown on the left (desktop) or on top (mobile). */
  hero: ReactNode
  children: ReactNode
}

export function AuthSplitLayout({ hero, children }: AuthSplitLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.hero}>{hero}</aside>

      <div className={styles.panel}>
        <header className={styles.header}>
          <span className={styles.secure}>
            <Lock size={13} strokeWidth={2} aria-hidden />
            Secure guest portal
          </span>
          <Link to={ROUTES.support} className={styles.concierge}>
            Concierge Desk
            <ChevronRight size={14} aria-hidden />
          </Link>
        </header>

        <motion.main className={styles.main} variants={stagger(0.12, 0.3)} initial="hidden" animate="visible">
          {children}
        </motion.main>

        <LegalFooter className={styles.footer} />
      </div>
    </div>
  )
}

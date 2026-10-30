import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import { HelixEmblem } from '@/components/brand/HelixEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { useScrolled } from '@/hooks/useScrolled'
import { EASE_OUT } from '@/lib/motion'
import type { OnboardingStepId } from '../config/steps'
import { OnboardingStepper } from './OnboardingStepper'
import styles from './OnboardingHeader.module.css'

interface OnboardingHeaderProps {
  currentStepId: OnboardingStepId
  /** Before an account exists there is nothing to save, so offer sign-in instead. */
  hasAccount: boolean
}

export function OnboardingHeader({ currentStepId, hasAccount }: OnboardingHeaderProps) {
  const scrolled = useScrolled()

  return (
    <motion.header
      className={styles.header}
      data-scrolled={scrolled || undefined}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
    >
      <div className={styles.inner}>
        <div className={styles.topBar}>
          <Link to={ROUTES.signIn} className={styles.lockup} aria-label="HELIX home">
            <HelixEmblem />
            <Wordmark size="sm" />
            <span className={styles.tagline}>Preventive Medicine &amp; Longevity</span>
          </Link>

          {hasAccount ? (
            // TODO(backend): persist the current step before leaving.
            <Link to={ROUTES.signIn} className={styles.action}>
              Save &amp; exit
              <ChevronRight size={14} aria-hidden />
            </Link>
          ) : (
            <p className={styles.member}>
              <span className={styles.memberText}>Already a member?</span>
              <Link to={ROUTES.signIn} className={styles.action}>
                Sign in
                <ChevronRight size={14} aria-hidden />
              </Link>
            </p>
          )}
        </div>

        <OnboardingStepper currentStepId={currentStepId} />
      </div>
    </motion.header>
  )
}

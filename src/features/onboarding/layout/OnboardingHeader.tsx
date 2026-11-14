import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { ROUTES } from '@/config/routes'
import { clearRemoteCache } from '@/hooks/useRemote'
import { signOut } from '@/features/auth/api/authApi'
import { useScrolled } from '@/hooks/useScrolled'
import { EASE_OUT } from '@/lib/motion'
import type { OnboardingStepId } from '../config/steps'
import { runExitTasks } from '../progress/exitTasks'
import { OnboardingStepper } from './OnboardingStepper'
import styles from './OnboardingHeader.module.css'

interface OnboardingHeaderProps {
  currentStepId: OnboardingStepId
  /** Before an account exists there is nothing to save, so offer sign-in instead. */
  hasAccount: boolean
}

export function OnboardingHeader({ currentStepId, hasAccount }: OnboardingHeaderProps) {
  const scrolled = useScrolled()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)

  // Saves anything pending, ends the session and returns to sign-in; signing in again resumes here.
  const saveAndExit = async () => {
    if (leaving) return
    setLeaving(true)
    await runExitTasks()
    try {
      await signOut()
    } catch {
      // The session may already have ended; leaving is still the right outcome.
    } finally {
      sessionStorage.removeItem('helix.onboarding.completed')
      clearRemoteCache()
      navigate(ROUTES.signIn, { replace: true })
    }
  }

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
          <Link to={ROUTES.signIn} className={styles.lockup} aria-label="HELIXA home">
            <HelixaEmblem />
            <Wordmark size="sm" />
            <span className={styles.tagline}>Preventive Medicine &amp; Longevity</span>
          </Link>

          {hasAccount ? (
            <button type="button" className={styles.action} onClick={saveAndExit} disabled={leaving} aria-busy={leaving}>
              {leaving ? 'Saving…' : 'Save & exit'}
              <ChevronRight size={14} aria-hidden />
            </button>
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

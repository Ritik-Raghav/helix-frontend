import { Lock } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import { useOnboardingProgress } from '../../../../progress/useOnboardingProgress'
import styles from './RegistrationSummary.module.css'

/** Details already given at registration, shown rather than asked again (PRD G06). */
export function RegistrationSummary() {
  const { guest } = useOnboardingProgress()
  if (!guest) return null

  return (
    <Card tone="ivory" className={styles.card}>
      <p className={styles.eyebrow}>From your registration</p>
      <dl className={styles.list}>
        <div>
          <dt>Name</dt>
          <dd>{guest.fullName}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{guest.email}</dd>
        </div>
      </dl>
      <p className={styles.note}>
        <Lock size={12} strokeWidth={2} aria-hidden /> Your date of birth and country are already on file. To change any
        of these, contact the Concierge Desk.
      </p>
    </Card>
  )
}

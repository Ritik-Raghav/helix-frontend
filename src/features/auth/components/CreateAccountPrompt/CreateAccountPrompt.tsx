import { ButtonLink } from '@/components/ui/Button/Button'
import { Reveal } from '@/components/motion/Reveal'
import { ROUTES } from '@/config/routes'
import styles from './CreateAccountPrompt.module.css'

export function CreateAccountPrompt() {
  return (
    <Reveal className={styles.prompt}>
      <div>
        <p className={styles.title}>New to HELIXA?</p>
        <p className={styles.text}>Reserve a voyage or begin your membership.</p>
      </div>
      <ButtonLink to={ROUTES.onboarding.account} variant="outline" size="sm">
        Create account
      </ButtonLink>
    </Reveal>
  )
}

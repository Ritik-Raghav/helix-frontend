import { getPasswordStrength } from '@/lib/passwordStrength'
import styles from './PasswordStrength.module.css'

const SEGMENTS = 4

/** Four-segment meter that fills and changes tone as the password improves. */
export function PasswordStrength({ password }: { password: string }) {
  const { level, label } = getPasswordStrength(password)

  return (
    <div className={styles.meter} data-level={level}>
      <div className={styles.bars} aria-hidden>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span key={i} className={styles.bar} data-active={i < level || undefined} />
        ))}
      </div>
      <span className={styles.label} aria-live="polite">
        {label && <span className="sr-only">Password strength: </span>}
        {label}
      </span>
    </div>
  )
}

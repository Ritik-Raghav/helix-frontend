import { ShieldCheck } from 'lucide-react'
import { cx } from '@/lib/cx'
import { REPLY_TIME } from '../../model/visuals'
import styles from './SecureNotice.module.css'

/** G46 rule: response times and "not for emergencies", wherever messages are written. */
export function SecureNotice({ className }: { className?: string }) {
  return (
    <p className={cx(styles.notice, className)}>
      <ShieldCheck size={15} strokeWidth={1.8} className={styles.icon} aria-hidden />
      <span>
        Secure messages are for non-urgent questions. {REPLY_TIME} <strong>Not for emergencies:</strong> in an emergency,
        call your local emergency number.
      </span>
    </p>
  )
}

import { RefreshCw } from 'lucide-react'
import styles from './ChangesBanner.module.css'

/** G40-style notice: something in the schedule moved and the guest hasn't seen it yet. */
export function ChangesBanner({ count }: { count: number }) {
  return (
    <div className={styles.banner} role="status">
      <RefreshCw size={17} strokeWidth={1.8} className={styles.icon} aria-hidden />
      <p>
        <strong>{count === 1 ? 'An appointment has changed.' : `${count} appointments have changed.`}</strong> Open the ones
        marked “Changed” to see what is new.
      </p>
    </div>
  )
}

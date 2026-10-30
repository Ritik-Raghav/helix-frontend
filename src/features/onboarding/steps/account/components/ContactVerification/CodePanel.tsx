import { useState } from 'react'
import { CircleCheck, Mail, Smartphone } from 'lucide-react'
import { OtpInput } from '@/components/ui/OtpInput/OtpInput'
import { useCountdown } from '@/hooks/useCountdown'
import type { ContactChannel } from '../../model/types'
import styles from './ContactVerification.module.css'

const CHANNEL_COPY = {
  email: { title: 'Email code', label: 'Email verification code', Icon: Mail },
  phone: { title: 'SMS code', label: 'SMS verification code', Icon: Smartphone },
} as const

interface CodePanelProps {
  channel: ContactChannel
  /** Masked destination, e.g. "el•••@example.com". */
  destination: string
  value: string
  onChange: (value: string) => void
  onResend: (channel: ContactChannel) => Promise<number>
  resendAvailableIn: number
  invalid?: boolean
  autoFocus?: boolean
}

export function CodePanel({
  channel,
  destination,
  value,
  onChange,
  onResend,
  resendAvailableIn,
  invalid,
  autoFocus,
}: CodePanelProps) {
  const { title, label, Icon } = CHANNEL_COPY[channel]
  const { remaining, restart } = useCountdown(resendAvailableIn)
  const [status, setStatus] = useState<'sent' | 'sending' | 'failed'>('sent')

  const resend = async () => {
    setStatus('sending')
    try {
      restart(await onResend(channel))
      onChange('')
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className={styles.panel} aria-label={title}>
      <header className={styles.panelHeader}>
        <span className={styles.panelIcon} aria-hidden>
          <Icon size={16} strokeWidth={1.7} />
        </span>
        <div className={styles.panelHeading}>
          <h3 className={styles.panelTitle}>{title}</h3>
          <p className={styles.destination} title={destination}>
            Sent to {destination}
          </p>
        </div>
      </header>

      <OtpInput label={label} value={value} onChange={onChange} invalid={invalid} autoFocus={autoFocus} />

      <div className={styles.panelFooter}>
        <span className={styles.status} data-status={status} aria-live="polite">
          {status === 'sent' && (
            <>
              <CircleCheck size={13} aria-hidden /> Code sent
            </>
          )}
          {status === 'sending' && 'Sending a new code…'}
          {status === 'failed' && "Couldn't resend. Please try again."}
        </span>
        <button type="button" className={styles.resend} onClick={resend} disabled={remaining > 0 || status === 'sending'}>
          {remaining > 0 ? `Resend in 0:${String(remaining).padStart(2, '0')}` : 'Resend code'}
        </button>
      </div>
    </section>
  )
}

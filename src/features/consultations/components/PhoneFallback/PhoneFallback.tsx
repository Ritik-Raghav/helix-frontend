import { useState } from 'react'
import { Phone } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { toApiError } from '@/lib/api/errors'
import { requestPhoneFallback } from '../../api/consultationsApi'
import type { ConsultationDetail } from '../../model/types'
import styles from './PhoneFallback.module.css'

interface PhoneFallbackProps {
  consultation: ConsultationDetail
  onRequested: (consultation: ConsultationDetail) => void
}

/** Q-17 fallback: the practitioner phones the guest when video won't work. */
export function PhoneFallback({ consultation, onRequested }: PhoneFallbackProps) {
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [phone, setPhone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const requested = Boolean(consultation.phoneFallbackRequestedAt)

  const request = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const response = await requestPhoneFallback(consultation.id)
      setPhone(response.phone)
      onRequested(response.consultation)
    } catch (err) {
      const apiError = toApiError(err)
      setError(
        apiError.kind === 'http' && apiError.status === 409
          ? apiError.message
          : "We couldn't send your request. Please call the Concierge Desk.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (requested) {
    return (
      <div className={styles.done} role="status">
        <Phone size={16} strokeWidth={1.8} className={styles.icon} aria-hidden />
        <p>
          {phone ? `Your practitioner will call you on ${phone}.` : 'Your practitioner will call you on your registered number.'}{' '}
          Please keep your phone close.
        </p>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      {!confirming && (
        <button type="button" className={styles.link} onClick={() => setConfirming(true)}>
          <Phone size={14} strokeWidth={1.8} aria-hidden />
          Video not working? Ask to be called instead
        </button>
      )}
      <Collapse show={confirming}>
        <div className={styles.confirm}>
          <p className={styles.text}>
            Your practitioner will phone your registered number instead of using video. You can stay on this page.
          </p>
          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>
          <div className={styles.actions}>
            <Button variant="secondary" size="sm" onClick={request} loading={submitting}>
              Call me instead
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={submitting}>
              Not now
            </Button>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

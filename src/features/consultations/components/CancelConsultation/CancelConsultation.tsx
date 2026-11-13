import { useState } from 'react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { toApiError } from '@/lib/api/errors'
import { cancelConsultation } from '../../api/consultationsApi'
import type { ConsultationDetail } from '../../model/types'
import styles from './CancelConsultation.module.css'

interface CancelConsultationProps {
  consultation: ConsultationDetail
  onCancelled: (consultation: ConsultationDetail) => void
}

/** Quiet "Cancel consultation" link that expands into an inline confirmation. */
export function CancelConsultation({ consultation, onCancelled }: CancelConsultationProps) {
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cancel = async () => {
    setSubmitting(true)
    setError(null)
    try {
      onCancelled(await cancelConsultation(consultation.id))
    } catch (err) {
      const apiError = toApiError(err)
      setError(
        apiError.kind === 'http' && apiError.status === 409
          ? apiError.message
          : "We couldn't cancel your consultation. Please try again.",
      )
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.wrap}>
      {!confirming && (
        <button type="button" className={styles.link} onClick={() => setConfirming(true)}>
          Cancel consultation
        </button>
      )}
      <Collapse show={confirming}>
        <div className={styles.confirm} role="group" aria-labelledby="cancel-question">
          <p id="cancel-question" className={styles.question}>
            Cancel this consultation?
          </p>
          <p className={styles.text}>The time will be released. You can book a new one whenever suits you.</p>
          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>
          <div className={styles.actions}>
            <Button variant="secondary" size="sm" onClick={cancel} loading={submitting}>
              Yes, cancel it
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={submitting}>
              Keep it
            </Button>
          </div>
        </div>
      </Collapse>
    </div>
  )
}

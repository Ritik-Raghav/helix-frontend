import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../../../components/StepActions/StepActions'
import type { ContactChannel, VerificationTargets } from '../../model/types'
import { CodePanel } from './CodePanel'
import styles from './ContactVerification.module.css'

const CODE_LENGTH = 6

interface ContactVerificationProps {
  targets: VerificationTargets
  onVerify: (emailCode: string, phoneCode: string) => Promise<string | null>
  onResend: (channel: ContactChannel) => Promise<number>
  onEditDetails: () => void
}

export function ContactVerification({ targets, onVerify, onResend, onEditDetails }: ContactVerificationProps) {
  const [emailCode, setEmailCode] = useState('')
  const [phoneCode, setPhoneCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const ready = emailCode.length === CODE_LENGTH && phoneCode.length === CODE_LENGTH

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!ready) return
    setSubmitting(true)
    setError(await onVerify(emailCode, phoneCode))
    setSubmitting(false)
  }

  const clearErrorAnd = (setter: (v: string) => void) => (value: string) => {
    setter(value)
    setError(null)
  }

  return (
    <Card accent>
      <form onSubmit={handleSubmit} noValidate>
        <motion.div className={styles.body} variants={stagger(0.08, 0.1)}>
          <Reveal className={styles.panels}>
            <CodePanel
              channel="email"
              destination={targets.email}
              value={emailCode}
              onChange={clearErrorAnd(setEmailCode)}
              onResend={onResend}
              resendAvailableIn={targets.resendAvailableIn}
              invalid={Boolean(error)}
              autoFocus
            />
            <CodePanel
              channel="phone"
              destination={targets.phone}
              value={phoneCode}
              onChange={clearErrorAnd(setPhoneCode)}
              onResend={onResend}
              resendAvailableIn={targets.resendAvailableIn}
              invalid={Boolean(error)}
            />
          </Reveal>

          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>

          <Reveal>
            <p className={styles.note}>
              <ShieldCheck size={14} strokeWidth={1.8} className={styles.noteIcon} aria-hidden />
              Codes expire after 10 minutes. HELIXA will never ask for them by phone or email.
            </p>
          </Reveal>

          <Reveal>
            <StepActions
              start={
                <Button variant="ghost" size="sm" onClick={onEditDetails} iconStart={<ArrowLeft size={15} aria-hidden />}>
                  Edit details
                </Button>
              }
            >
              <Button
                type="submit"
                disabled={!ready}
                loading={submitting}
                loadingLabel="Verifying your details"
                iconEnd={<ArrowRight size={16} aria-hidden />}
              >
                Verify and continue
              </Button>
            </StepActions>
          </Reveal>
        </motion.div>
      </form>
    </Card>
  )
}

import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { PhoneField } from '@/components/ui/Select/PhoneField'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../../../components/StepActions/StepActions'
import { DEFAULT_COUNTRY, DIAL_CODE_OPTIONS, findCountry } from '../../model/countries'
import type { ContactChannel, VerificationTargets } from '../../model/types'
import { CodePanel } from './CodePanel'
import styles from './ContactVerification.module.css'

const CODE_LENGTH = 6

interface ContactVerificationProps {
  targets: VerificationTargets
  onVerify: (phoneCode: string, emailCode?: string) => Promise<string | null>
  onResend: (channel: ContactChannel) => Promise<number>
  /** Corrects the number (E.164) and sends a new code; returns an error message or null. */
  onChangePhone: (phone: string) => Promise<string | null>
}

function ChangeNumber({ onChangePhone, onDone }: { onChangePhone: ContactVerificationProps['onChangePhone']; onDone: () => void }) {
  const [country, setCountry] = useState(DEFAULT_COUNTRY)
  const [number, setNumber] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    const digits = number.replace(/[^\d]/g, '').replace(/^0+/, '')
    if (digits.length < 5) {
      setError('Please enter your mobile number.')
      return
    }
    setSaving(true)
    const message = await onChangePhone(`${findCountry(country)?.dialCode ?? ''}${digits}`)
    setSaving(false)
    setError(message)
    if (!message) onDone()
  }

  return (
    <div className={styles.changeNumber}>
      <PhoneField
        label="Mobile number"
        dialCodeOptions={DIAL_CODE_OPTIONS}
        dialCodeProps={{ value: country, onChange: (event) => setCountry(event.target.value) }}
        numberProps={{
          value: number,
          placeholder: '7700 900142',
          onChange: (event) => {
            setNumber(event.target.value)
            setError(null)
          },
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void submit()
            }
          },
        }}
        error={error ?? undefined}
      />
      <div className={styles.changeActions}>
        <Button size="sm" variant="secondary" loading={saving} onClick={() => void submit()}>
          Send code to this number
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

/** G03 verification: the SMS code (and the email code once email codes are switched on). */
export function ContactVerification({ targets, onVerify, onResend, onChangePhone }: ContactVerificationProps) {
  const [emailCode, setEmailCode] = useState('')
  const [phoneCode, setPhoneCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [changing, setChanging] = useState(false)
  const needsEmail = Boolean(targets.email)
  const ready = phoneCode.length === CODE_LENGTH && (!needsEmail || emailCode.length === CODE_LENGTH)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!ready) return
    setSubmitting(true)
    setError(await onVerify(phoneCode, needsEmail ? emailCode : undefined))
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
          <Collapse show={Boolean(targets.notice)}>
            <Alert tone="error">{targets.notice?.message}</Alert>
          </Collapse>

          <Reveal className={needsEmail ? styles.panels : `${styles.panels} ${styles.single}`}>
            {targets.email && (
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
            )}
            <CodePanel
              key={targets.phone}
              channel="phone"
              destination={targets.phone}
              value={phoneCode}
              onChange={clearErrorAnd(setPhoneCode)}
              onResend={onResend}
              resendAvailableIn={targets.resendAvailableIn}
              invalid={Boolean(error)}
              autoFocus={!needsEmail}
            />
          </Reveal>

          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>

          <Reveal>
            {changing ? (
              <ChangeNumber
                onChangePhone={async (phone) => {
                  const message = await onChangePhone(phone)
                  if (!message) {
                    setPhoneCode('')
                    setError(null)
                  }
                  return message
                }}
                onDone={() => setChanging(false)}
              />
            ) : (
              <button type="button" className={styles.changeLink} onClick={() => setChanging(true)}>
                Wrong number? Change it
              </button>
            )}
          </Reveal>

          <Reveal>
            <p className={styles.note}>
              <ShieldCheck size={14} strokeWidth={1.8} className={styles.noteIcon} aria-hidden />
              Codes expire after 10 minutes. HELIXA will never ask for them by phone or email.
            </p>
          </Reveal>

          <Reveal>
            <StepActions>
              <Button
                type="submit"
                disabled={!ready}
                loading={submitting}
                loadingLabel="Verifying your number"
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

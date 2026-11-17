import { useState } from 'react'
import { CircleCheck, Send } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Button } from '@/components/ui/Button/Button'
import { OtpInput } from '@/components/ui/OtpInput/OtpInput'
import { useCountdown } from '@/hooks/useCountdown'
import { toApiError } from '@/lib/api/errors'
import { sendEmailCode, sendPhoneCode, verifyEmailCode, verifyPhoneCode } from '../../api/registrationApi'
import type { CodeVerificationState, VerificationChannel } from '../../model/verification'
import styles from './CodeVerification.module.css'

const CODE_LENGTH = 6

const CHANNELS = {
  phone: {
    send: sendPhoneCode,
    verify: verifyPhoneCode,
    hint: "We'll text a 6-digit code to confirm it's your number.",
    codeLabel: 'SMS verification code',
    expiry: 'Codes expire after 10 minutes.',
    verified: 'Mobile number verified',
  },
  email: {
    send: sendEmailCode,
    verify: verifyEmailCode,
    hint: "We'll email a 6-digit code to confirm it's your address.",
    codeLabel: 'Email verification code',
    expiry: 'Codes expire after 10 minutes. Not there? Check spam.',
    verified: 'Email address verified',
  },
} as const

interface CodeVerificationProps {
  channel: VerificationChannel
  /** The number in E.164 or the email address as typed, or null while it isn't complete yet. */
  target: string | null
  state: CodeVerificationState
  onChange: (state: CodeVerificationState) => void
}

function messageFor(err: unknown, fallback: string) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection."
  if (error.kind === 'http' && error.status && error.status < 500 && error.code !== 'VALIDATION_ERROR') return error.message
  if (error.status === 503) return error.message
  return fallback
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** Registration and Profile: send a 6-digit code to the mobile number or email and confirm it, right under the field. */
export function CodeVerification({ channel, target, state, onChange }: CodeVerificationProps) {
  const copy = CHANNELS[channel]
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'sending' | 'checking' | null>(null)
  const { remaining, restart } = useCountdown(0)
  // The resend wait applies to the destination the code went to; a different one can be sent to at once.
  const [waitFor, setWaitFor] = useState<string | null>(null)
  const waiting = remaining > 0 && waitFor === target

  const send = async () => {
    if (!target || busy) return
    setBusy('sending')
    setError(null)
    try {
      const sent = await copy.send(target)
      onChange({ status: 'sent', target, sentTo: sent.sentTo })
      setWaitFor(target)
      restart(sent.resendAvailableIn)
      setCode('')
    } catch (err) {
      setError(messageFor(err, "We couldn't send a code. Please try again."))
      const { retryAfter } = toApiError(err)
      if (retryAfter) {
        setWaitFor(target)
        restart(retryAfter)
      }
    } finally {
      setBusy(null)
    }
  }

  const check = async (value: string) => {
    if (state.status !== 'sent' || value.length !== CODE_LENGTH || busy) return
    setBusy('checking')
    setError(null)
    try {
      const { verificationToken } = await copy.verify(state.target, value)
      onChange({ status: 'verified', target: state.target, token: verificationToken })
    } catch (err) {
      setError(messageFor(err, "We couldn't check the code. Please try again."))
      setCode('')
    } finally {
      setBusy(null)
    }
  }

  if (state.status === 'verified') {
    return (
      <p className={styles.verified} role="status">
        <CircleCheck size={15} strokeWidth={2} aria-hidden />
        {copy.verified}
      </p>
    )
  }

  return (
    <div className={styles.block}>
      {state.status === 'idle' ? (
        <div className={styles.row}>
          <span className={styles.hint}>{copy.hint}</span>
          <Button
            size="sm"
            variant="secondary"
            className={styles.send}
            iconStart={<Send size={14} aria-hidden />}
            onClick={() => void send()}
            disabled={!target || waiting}
            loading={busy === 'sending'}
            loadingLabel="Sending code"
          >
            {waiting ? `Send code (${clock(remaining)})` : 'Send code'}
          </Button>
        </div>
      ) : (
        <div className={styles.panel}>
          <p className={styles.sentTo}>
            Enter the code sent to <span className={styles.destination}>{state.sentTo}</span>
          </p>
          <div className={styles.otp}>
            <OtpInput
              label={copy.codeLabel}
              value={code}
              onChange={(value) => {
                setCode(value)
                setError(null)
                if (value.length === CODE_LENGTH) void check(value)
              }}
              invalid={Boolean(error)}
              disabled={busy === 'checking'}
              autoFocus
            />
          </div>
          <div className={styles.meta}>
            <span className={styles.hint} aria-live="polite">
              {busy === 'checking' ? 'Checking…' : copy.expiry}
            </span>
            <button type="button" className={styles.link} onClick={() => void send()} disabled={remaining > 0 || busy !== null}>
              {remaining > 0 ? `Resend in ${clock(remaining)}` : 'Resend code'}
            </button>
          </div>
        </div>
      )}
      <Collapse show={Boolean(error)}>
        <p className={styles.error} role="alert">
          {error}
        </p>
      </Collapse>
    </div>
  )
}

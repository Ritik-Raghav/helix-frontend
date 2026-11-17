import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CircleCheck, LifeBuoy, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { OtpInput } from '@/components/ui/OtpInput/OtpInput'
import { PasswordStrength } from '@/components/ui/PasswordStrength/PasswordStrength'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { ROUTES } from '@/config/routes'
import { getSignUpOptions } from '@/features/onboarding/steps/account/api/registrationApi'
import { useCountdown } from '@/hooks/useCountdown'
import { toApiError } from '@/lib/api/errors'
import { completePasswordReset, resendPasswordReset, startPasswordReset, type ResetChallenge } from '../../api/passwordResetApi'
import { AuthCard } from '../../components/AuthCard/AuthCard'
import { AuthSplitLayout } from '../../components/AuthSplitLayout/AuthSplitLayout'
import { EditorialHero } from '../../components/EditorialHero/EditorialHero'
import styles from './ForgotPasswordPage.module.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CODE_LENGTH = 6

type Phase = 'email' | 'code' | 'done' | 'unavailable'

function describe(err: unknown, fallback: string) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection and try again."
  if (error.status && error.status < 500 && error.code !== 'VALIDATION_ERROR') return error.message
  return fallback
}

function passwordProblem(password: string) {
  if (password.length < 10) return 'Use at least 10 characters.'
  if (!/[A-Za-z]/.test(password)) return 'Include at least one letter.'
  if (!/\d/.test(password)) return 'Include at least one number.'
  return null
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** "Forgot password?": a code texted to the account's mobile number, then a new password. */
export function ForgotPasswordPage() {
  const [phase, setPhase] = useState<Phase>('email')
  const [email, setEmail] = useState('')
  const [challenge, setChallenge] = useState<ResetChallenge | null>(null)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { remaining, restart } = useCountdown(0)

  useEffect(() => {
    let active = true
    getSignUpOptions()
      .then((options) => active && !options.phoneVerification && setPhase('unavailable'))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const emailError = submitted && !EMAIL.test(email.trim()) ? 'Please enter the email address you sign in with.' : undefined
  const codeError = submitted && code.length !== CODE_LENGTH ? 'Enter the 6-digit code from the text message.' : undefined
  const passwordError = submitted ? (passwordProblem(password) ?? undefined) : undefined
  const confirmError = submitted && confirm !== password ? "The passwords don't match." : undefined

  const fail = (err: unknown, fallback: string) => {
    const apiError = toApiError(err)
    if (apiError.code === 'RESET_UNAVAILABLE') return setPhase('unavailable')
    if (apiError.code === 'RESET_EXPIRED') {
      setPhase('email')
      setChallenge(null)
    }
    if (apiError.code === 'INVALID_PHONE_CODE' || apiError.code === 'TOO_MANY_ATTEMPTS' || apiError.code === 'CODE_EXPIRED') setCode('')
    setError(describe(err, fallback))
  }

  const sendCode = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setError(null)
    if (!EMAIL.test(email.trim())) return
    setBusy(true)
    try {
      const next = await startPasswordReset(email.trim().toLowerCase())
      setChallenge(next)
      restart(next.resendAvailableIn)
      setSubmitted(false)
      setPhase('code')
    } catch (err) {
      fail(err, "We couldn't start the reset. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const resend = async () => {
    if (!challenge || remaining > 0) return
    setError(null)
    try {
      const next = await resendPasswordReset(challenge.token)
      setChallenge(next)
      restart(next.resendAvailableIn)
      setCode('')
    } catch (err) {
      fail(err, "We couldn't send another code. Please try again.")
    }
  }

  const reset = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setError(null)
    if (!challenge || code.length !== CODE_LENGTH || passwordProblem(password) || confirm !== password) return
    setBusy(true)
    try {
      await completePasswordReset({ token: challenge.token, code, newPassword: password })
      setPhase('done')
    } catch (err) {
      fail(err, "We couldn't change your password. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const back = (
    <Link to={ROUTES.signIn} className={styles.back}>
      <ArrowLeft size={14} aria-hidden /> Back to sign in
    </Link>
  )

  return (
    <AuthSplitLayout hero={<EditorialHero />}>
      <title>Reset your password · HELIXA</title>

      {phase === 'email' && (
        <AuthCard
          eyebrow="Account recovery"
          title="Forgotten your password?"
          description="Enter the email you sign in with. We'll text a 6-digit code to the mobile number on your account."
        >
          <Reveal>
            <form className={styles.form} onSubmit={(event) => void sendCode(event)} noValidate>
              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={emailError}
                autoFocus
              />
              <Collapse show={Boolean(error)}>
                <Alert tone="error">{error}</Alert>
              </Collapse>
              <Button type="submit" fullWidth loading={busy} loadingLabel="Sending code" iconEnd={<ArrowRight size={16} aria-hidden />}>
                Text me a code
              </Button>
            </form>
          </Reveal>
          <Reveal className={styles.footerRow}>{back}</Reveal>
        </AuthCard>
      )}

      {phase === 'code' && challenge && (
        <AuthCard
          eyebrow="Account recovery"
          title="Check your phone"
          description={`If ${email.trim()} belongs to a HELIXA account, a 6-digit code is on its way to the mobile number on that account. It expires after ${challenge.expiresInMinutes} minutes.`}
        >
          <Reveal>
            <form className={styles.form} onSubmit={(event) => void reset(event)} noValidate>
              <div className={styles.codeBlock}>
                <OtpInput
                  label="Code from the text message"
                  value={code}
                  onChange={(value) => {
                    setCode(value)
                    setError(null)
                  }}
                  invalid={Boolean(codeError)}
                  autoFocus
                />
                <div className={styles.codeMeta}>
                  <span className={codeError ? styles.codeError : undefined}>{codeError ?? 'No text? Check the number on your account with the Concierge Desk.'}</span>
                  <button type="button" className={styles.link} onClick={() => void resend()} disabled={remaining > 0}>
                    {remaining > 0 ? `Resend in ${clock(remaining)}` : 'Send a new code'}
                  </button>
                </div>
              </div>
              <div className={styles.passwordGroup}>
                <PasswordField
                  label="New password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={passwordError}
                />
                <PasswordStrength password={password} />
              </div>
              <PasswordField
                label="Confirm new password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                error={confirmError}
              />
              <p className={styles.note}>
                <ShieldCheck size={14} aria-hidden /> You'll be signed out on every device. HELIXA will never ask for this code by phone or email.
              </p>
              <Collapse show={Boolean(error)}>
                <Alert tone="error">{error}</Alert>
              </Collapse>
              <Button type="submit" fullWidth loading={busy} loadingLabel="Saving" iconEnd={<ArrowRight size={16} aria-hidden />}>
                Set new password
              </Button>
            </form>
          </Reveal>
          <Reveal className={styles.footerRow}>
            <button
              type="button"
              className={styles.link}
              onClick={() => {
                setPhase('email')
                setChallenge(null)
                setCode('')
                setError(null)
                setSubmitted(false)
              }}
            >
              Use a different email
            </button>
            {back}
          </Reveal>
        </AuthCard>
      )}

      {phase === 'done' && (
        <AuthCard eyebrow="Account recovery" title="Your password is changed">
          <Reveal className={styles.done}>
            <CircleCheck size={28} strokeWidth={1.5} className={styles.doneIcon} aria-hidden />
            <p className={styles.doneText}>For your security, every device has been signed out. Sign in with your new password.</p>
          </Reveal>
          <Reveal>
            <ButtonLink to={ROUTES.signIn} fullWidth iconEnd={<ArrowRight size={16} aria-hidden />}>
              Sign in
            </ButtonLink>
          </Reveal>
        </AuthCard>
      )}

      {phase === 'unavailable' && (
        <AuthCard
          eyebrow="Account recovery"
          title="Forgotten your password?"
          description="Password resets by text message aren't switched on yet. The Concierge Desk can confirm your identity and help you set a new password."
        >
          <Reveal>
            <ButtonLink to={ROUTES.support} variant="secondary" fullWidth iconStart={<LifeBuoy size={16} aria-hidden />}>
              Contact the Concierge Desk
            </ButtonLink>
          </Reveal>
          <Reveal className={styles.footerRow}>{back}</Reveal>
        </AuthCard>
      )}
    </AuthSplitLayout>
  )
}

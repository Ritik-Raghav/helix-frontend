import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DoorOpen } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { toApiError } from '@/lib/api/errors'
import { cancelClosure, requestClosure } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { formatDate, isOpenRequest } from '../../model/format'
import type { AccountRequest, Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './CloseAccount.module.css'

const schema = z.object({
  currentPassword: z.string().min(1, 'Please enter your password.'),
  confirmation: z.string().refine((value) => value.trim().toUpperCase() === 'CLOSE', 'Type CLOSE to confirm.'),
})

type Values = z.infer<typeof schema>

interface CloseAccountProps {
  request: AccountRequest | null
  onChanged: (profile: Profile) => void
}

/** G47 account closure, with the medical-record retention explanation (BR-22). Closure is completed by the team. */
export function CloseAccount({ request, onChanged }: CloseAccountProps) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = isOpenRequest(request?.status)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', confirmation: '' },
    mode: 'onTouched',
  })
  const {
    register,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = form

  const submit = form.handleSubmit(async (values) => {
    setError(null)
    try {
      onChanged(await requestClosure(values.currentPassword))
      form.reset()
      setAsking(false)
    } catch (err) {
      const apiError = toApiError(err)
      if (apiError.field === 'currentPassword') setFieldError('currentPassword', { message: apiError.message }, { shouldFocus: true })
      else setError(messageFor(err, "We couldn't send your request. Please try again."))
    }
  })

  const withdraw = async () => {
    setBusy(true)
    setError(null)
    try {
      onChanged(await cancelClosure())
    } catch (err) {
      setError(messageFor(err, "We couldn't withdraw the request. Please try again."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProfileSection id="close" icon={DoorOpen} title="Close your account" tone="ivory">
      <p className={shared.text}>
        Closing your account ends your membership and stops all services, notifications and ring syncing. By law, HELIXA must
        keep your medical records, such as results, consultation notes and prescriptions, for the required retention
        period, even after closure. They are kept securely and used only where the law requires.
      </p>

      {pending && request ? (
        <div className={shared.panel} role="status">
          <div className={styles.head}>
            <p className={shared.panelTitle}>Closure requested</p>
            <Chip tone="pending" dot>
              Pending
            </Chip>
          </div>
          <p className={shared.text}>
            Requested on {formatDate(request.requestedAt)}. The Concierge Desk will contact you to settle anything outstanding
            before the account is closed. You can keep using HELIXA until then.
          </p>
          {request.status === 'requested' && (
            <button type="button" className={shared.quietLink} disabled={busy} onClick={() => void withdraw()}>
              I've changed my mind: keep my account
            </button>
          )}
        </div>
      ) : (
        <>
          {!asking && (
            <button type="button" className={shared.quietLink} onClick={() => setAsking(true)}>
              Request to close my account
            </button>
          )}
          <Collapse show={asking}>
            <form className={shared.panel} onSubmit={(event) => void submit(event)} noValidate>
              <p className={shared.panelTitle}>Are you sure?</p>
              <p className={shared.text}>
                The team will confirm the closure with you. Anything already paid for, booked or on its way will be settled
                with you first.
              </p>
              <PasswordField
                label="Your password"
                autoComplete="current-password"
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />
              <TextField
                label="Type CLOSE to confirm"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                error={errors.confirmation?.message}
                {...register('confirmation')}
              />
              <div className={shared.actions}>
                <Button type="submit" variant="secondary" size="sm" loading={isSubmitting}>
                  Request closure
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isSubmitting}
                  onClick={() => {
                    form.reset()
                    setAsking(false)
                  }}
                >
                  Keep my account
                </Button>
              </div>
            </form>
          </Collapse>
        </>
      )}
      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
    </ProfileSection>
  )
}

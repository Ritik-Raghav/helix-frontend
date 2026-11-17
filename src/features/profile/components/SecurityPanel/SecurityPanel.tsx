import { useState } from 'react'
import { KeyRound, LockKeyhole } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { useRemote } from '@/hooks/useRemote'
import { endOtherSessions, endSession, getSessions } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { useFlash } from '../../hooks/useFlash'
import type { SignedInSession } from '../../model/types'
import { PasswordForm } from '../PasswordForm/PasswordForm'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import { SessionList } from '../SessionList/SessionList'
import shared from '../shared/settings.module.css'
import styles from './SecurityPanel.module.css'

/** G47 security: change password and the devices signed in to the account. */
export function SecurityPanel() {
  const { state, replace, retry } = useRemote(getSessions, 'sessions', "We couldn't load your signed-in devices.")
  const [changing, setChanging] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [notice, setNotice] = useFlash()
  const [error, setError] = useState<string | null>(null)

  const run = async (id: string, action: () => Promise<SignedInSession[]>, done: string) => {
    setBusyId(id)
    setError(null)
    setNotice(null)
    try {
      replace(await action())
      setNotice(done)
    } catch (err) {
      setError(messageFor(err, "We couldn't sign that device out. Please try again."))
    } finally {
      setBusyId(null)
    }
  }

  const others = state.status === 'ready' ? state.data.filter((session) => !session.current).length : 0

  return (
    <ProfileSection id="security" icon={LockKeyhole} title="Security" description="Keep your account safe and see where you're signed in.">
      <Collapse show={!changing}>
        <Button
          variant="secondary"
          size="sm"
          className={styles.start}
          iconStart={<KeyRound size={15} aria-hidden />}
          onClick={() => {
            setNotice(null)
            setChanging(true)
          }}
        >
          Change password
        </Button>
      </Collapse>
      <Collapse show={changing}>
        <PasswordForm
          onClose={() => setChanging(false)}
          onChanged={(sessions) => {
            replace(sessions)
            setChanging(false)
            setNotice('Your password has been changed. Other devices have been signed out.')
          }}
        />
      </Collapse>

      <div className={styles.devices}>
        <div className={styles.devicesHead}>
          <h3 className={styles.subTitle}>Signed-in devices</h3>
          {others > 0 && (
            <Button
              size="sm"
              variant="ghost"
              loading={busyId === 'others'}
              onClick={() => void run('others', endOtherSessions, 'Signed out of every other device.')}
            >
              Sign out of all other devices
            </Button>
          )}
        </div>
        {state.status === 'loading' && <Skeleton height={64} radius="md" />}
        {state.status === 'error' && (
          <div className={shared.actions}>
            <Alert tone="error">{state.message}</Alert>
            <Button variant="ghost" size="sm" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
        {state.status === 'ready' && (
          <SessionList
            sessions={state.data}
            busyId={busyId}
            onEnd={(sessionId) => void run(sessionId, () => endSession(sessionId), 'That device has been signed out.')}
          />
        )}
      </div>

      <Collapse show={Boolean(notice)}>
        <Alert tone="info">{notice}</Alert>
      </Collapse>
      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>

      <p className={shared.fine}>Two-step sign-in and passkeys are coming to HELIXA. We'll let you know when you can turn them on.</p>
    </ProfileSection>
  )
}

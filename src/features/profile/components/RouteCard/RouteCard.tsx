import { useState } from 'react'
import { Compass } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { LongTextInput } from '@/features/onboarding/steps/assessment/components/LongTextInput/LongTextInput'
import { Field } from '@/components/ui/Field/Field'
import { cancelRouteChange, requestRouteChange } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { formatDate, isOpenRequest, REQUEST_TEXT, ROUTE_TEXT } from '../../model/format'
import type { Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './RouteCard.module.css'

interface RouteCardProps {
  route: Profile['route']
  onChanged: (profile: Profile) => void
}

/** G47 current route with "Request route change" (decided by the team on G29; BR-10 keeps everything). */
export function RouteCard({ route, onChanged }: RouteCardProps) {
  const [asking, setAsking] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const request = route.request
  const open = isOpenRequest(request?.status)
  const current = route.current ? ROUTE_TEXT[route.current] : null
  const other = route.current === 'voyage' ? ROUTE_TEXT['non-voyage'] : ROUTE_TEXT.voyage

  const run = async (action: () => Promise<Profile>, failure: string) => {
    setBusy(true)
    setError(null)
    try {
      onChanged(await action())
      setAsking(false)
      setReason('')
    } catch (err) {
      setError(messageFor(err, failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProfileSection
      id="route"
      icon={Compass}
      title="Your route"
      description="Your route is an administrative choice, not a medical decision. You can ask to change it at any time."
    >
      {current ? (
        <div className={styles.current}>
          <Chip tone="gold">{current.label}</Chip>
          <p className={shared.text}>{current.text}</p>
        </div>
      ) : (
        <p className={shared.text}>You haven't chosen a route yet.</p>
      )}

      {request && open && (
        <div className={shared.panel} role="status">
          <div className={styles.requestHead}>
            <p className={shared.panelTitle}>Change to {ROUTE_TEXT[request.toRoute].label} requested</p>
            <Chip tone="pending" dot>
              {REQUEST_TEXT[request.status] ?? 'Requested'}
            </Chip>
          </div>
          <p className={shared.text}>
            Sent on {formatDate(request.requestedAt)}. The care team will contact you to talk it through. Your results, ring
            history, assessment and programmes stay exactly as they are.
          </p>
          {request.status === 'requested' && (
            <button
              type="button"
              className={shared.quietLink}
              disabled={busy}
              onClick={() => void run(cancelRouteChange, "We couldn't withdraw the request. Please try again.")}
            >
              Withdraw this request
            </button>
          )}
        </div>
      )}

      {request && request.status === 'declined' && (
        <p className={shared.fine}>
          Your request on {formatDate(request.requestedAt)} to change to {ROUTE_TEXT[request.toRoute].label} was not
          approved. The Concierge Desk can explain why.
        </p>
      )}

      {current && !open && !asking && (
        <Button variant="secondary" size="sm" className={styles.start} onClick={() => setAsking(true)}>
          Request a route change
        </Button>
      )}

      <Collapse show={asking}>
        <div className={shared.panel}>
          <p className={shared.panelTitle}>Change to {other.label}?</p>
          <p className={shared.text}>{other.text}</p>
          <p className={shared.text}>
            Nothing is lost: your account, results, ring history and programmes carry over. The team confirms any change to
            appointments or billing with you before it happens.
          </p>
          <Field
            label="Anything we should know?"
            htmlFor="route-reason"
            messageId="route-reason-message"
            labelAction={<span className={shared.fine}>Optional</span>}
          >
            <LongTextInput id="route-reason" value={reason} onChange={setReason} maxLength={600} />
          </Field>
          <div className={shared.actions}>
            <Button
              size="sm"
              loading={busy}
              onClick={() => void run(() => requestRouteChange(reason), "We couldn't send your request. Please try again.")}
            >
              Send request
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => setAsking(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Collapse>

      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
    </ProfileSection>
  )
}

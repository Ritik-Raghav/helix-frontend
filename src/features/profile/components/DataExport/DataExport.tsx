import { useState } from 'react'
import { FileArchive } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { requestExport } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { formatDate, isOpenRequest } from '../../model/format'
import type { AccountRequest, Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './DataExport.module.css'

interface DataExportProps {
  request: AccountRequest | null
  onRequested: (profile: Profile) => void
}

/** G47 data export: ask for a copy of everything HELIXA holds (states: requested, ready). */
export function DataExport({ request, onRequested }: DataExportProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const open = isOpenRequest(request?.status)

  const ask = async () => {
    setBusy(true)
    setError(null)
    try {
      onRequested(await requestExport())
    } catch (err) {
      setError(messageFor(err, "We couldn't send your request. Please try again."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProfileSection
      id="export"
      icon={FileArchive}
      title="Your data"
      description="Ask for a copy of the information HELIXA holds about you: your details, consents, assessment, orders, results, consultations and ring data."
    >
      {open && request ? (
        <div className={shared.panel} role="status">
          <div className={styles.head}>
            <p className={shared.panelTitle}>We're preparing your archive</p>
            <Chip tone="pending" dot>
              Requested
            </Chip>
          </div>
          <p className={shared.text}>
            Requested on {formatDate(request.requestedAt)}. The Concierge Desk will send it to you securely within one month,
            and usually much sooner.
          </p>
        </div>
      ) : (
        <>
          {request?.status === 'completed' && request.completedAt && (
            <p className={shared.text}>Your last archive was sent on {formatDate(request.completedAt)}.</p>
          )}
          <Button variant="secondary" size="sm" className={styles.start} loading={busy} onClick={() => void ask()}>
            Request a copy of my data
          </Button>
        </>
      )}
      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
    </ProfileSection>
  )
}

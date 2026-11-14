import { useId, useState } from 'react'
import { ChevronDown, Download, History, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { DisclosureCard } from '@/components/ui/DisclosureCard/DisclosureCard'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { Switch } from '@/components/ui/Switch/Switch'
import { useRemote } from '@/hooks/useRemote'
import { acceptUpdatedConsents, consentPdfUrl, getConsents, setConsent } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import { formatDate, formatMoment } from '../../model/format'
import type { ConsentItem, ConsentOverview } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './ConsentList.module.css'

const ACTION_TEXT = { given: 'Given', withdrawn: 'Withdrawn', declined: 'Not given' } as const

function statusLine(item: ConsentItem) {
  if (!item.at || !item.version) return 'Not answered yet'
  const verb = item.status === 'given' ? 'Given' : item.status === 'withdrawn' ? 'Withdrawn' : 'Not given'
  return `${verb} ${formatDate(item.at)} · version ${item.version}`
}

interface RowProps {
  item: ConsentItem
  busy: boolean
  onToggle: (accepted: boolean) => void
}

function ConsentRow({ item, busy, onToggle }: RowProps) {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const bodyId = useId()
  const given = item.status === 'given'
  return (
    <li className={shared.row}>
      <div className={shared.rowMain}>
        <p id={titleId} className={styles.title}>
          {item.title}
        </p>
        {item.summary && <p className={shared.text}>{item.summary}</p>}
        <p className={shared.fine}>{statusLine(item)}</p>
        <button
          type="button"
          className={styles.more}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Hide the full wording' : 'Read the full wording'}
          <ChevronDown size={14} aria-hidden className={styles.chevron} data-open={open || undefined} />
        </button>
        <Collapse show={open}>
          <p id={bodyId} className={styles.body}>
            {item.body}
          </p>
        </Collapse>
      </div>
      <div className={styles.control}>
        {item.required ? (
          <Chip tone={given ? 'success' : 'pending'} dot>
            {given ? (item.outdated ? 'Earlier version' : 'Required · given') : 'Required'}
          </Chip>
        ) : (
          <label className={styles.switchLabel}>
            <span className={styles.switchText}>{given ? 'On' : 'Off'}</span>
            <Switch checked={given} disabled={busy} aria-labelledby={titleId} onChange={(event) => onToggle(event.target.checked)} />
          </label>
        )}
      </div>
    </li>
  )
}

/** G47 consent versions with dates, the full wording, optional consents to give or withdraw (BR-15, BR-17). */
export function ConsentList() {
  const { state, replace, retry } = useRemote(getConsents, 'consents', "We couldn't load your consents.")
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const run = async (key: string, action: () => Promise<ConsentOverview>, done: string, failure: string) => {
    setBusyKey(key)
    setError(null)
    setNotice(null)
    try {
      replace(await action())
      setNotice(done)
    } catch (err) {
      setError(messageFor(err, failure))
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <ProfileSection
      id="consents"
      icon={ShieldCheck}
      title="Consents"
      description="What you have agreed to, and when. Withdrawing an optional consent never removes your reports or history."
    >
      {state.status === 'loading' && (
        <div className={styles.loading} aria-busy="true">
          <Skeleton height={72} radius="md" />
          <Skeleton height={72} radius="md" />
          <Skeleton height={72} radius="md" />
        </div>
      )}
      {state.status === 'error' && (
        <div className={shared.actions}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="ghost" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          {state.data.items.some((item) => item.required && (item.outdated || item.status !== 'given')) && (
            <div className={shared.panel}>
              <p className={shared.panelTitle}>
                {state.data.items.some((item) => item.outdated)
                  ? 'The consent wording has been updated'
                  : 'Some required consents need your confirmation'}
              </p>
              <p className={shared.text}>
                Version {state.data.currentVersion} is now in use. Please read the required items below and confirm them so
                your care can continue as before.
              </p>
              <Button
                size="sm"
                className={styles.confirm}
                loading={busyKey === 'review'}
                onClick={() =>
                  void run(
                    'review',
                    () => acceptUpdatedConsents(state.data.currentVersion),
                    'Thank you. Your consents are up to date.',
                    "We couldn't record your consent. Please try again.",
                  )
                }
              >
                I confirm the required items
              </Button>
            </div>
          )}

          <ul className={shared.list}>
            {state.data.items.map((item) => (
              <ConsentRow
                key={item.key}
                item={item}
                busy={busyKey !== null}
                onToggle={(accepted) =>
                  void run(
                    item.key,
                    () => setConsent(item.key, accepted),
                    accepted ? 'Consent given.' : 'Consent withdrawn. Anything already shared stays as it was.',
                    "We couldn't change this consent. Please try again.",
                  )
                }
              />
            ))}
          </ul>

          <Collapse show={Boolean(notice)}>
            <Alert tone="info">{notice}</Alert>
          </Collapse>
          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>

          <p className={shared.fine}>
            Required consents are needed to provide your care. To withdraw one, contact the Concierge Desk; they will explain
            what changes and what HELIXA must keep by law.
          </p>

          <div className={shared.actions}>
            <a className={styles.download} href={consentPdfUrl(state.data.currentVersion)} download>
              <Download size={15} aria-hidden />
              Download version {state.data.currentVersion} (PDF)
            </a>
          </div>

          {state.data.history.length > 0 && (
            <DisclosureCard icon={History} title="Consent history" hint={`${state.data.history.length} entries`}>
              <ol className={styles.history}>
                {state.data.history.map((entry) => (
                  <li key={entry.id} className={styles.entry}>
                    <span className={styles.when}>{formatMoment(entry.at)}</span>
                    <span className={styles.what}>
                      {ACTION_TEXT[entry.action]}: {entry.title} <span className={shared.fine}>v{entry.version}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </DisclosureCard>
          )}
        </>
      )}
    </ProfileSection>
  )
}

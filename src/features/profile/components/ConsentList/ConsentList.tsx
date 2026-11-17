import { useId, useState } from 'react'
import { Check, ChevronDown, CircleDashed, Download, History, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { DisclosureCard } from '@/components/ui/DisclosureCard/DisclosureCard'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { Switch } from '@/components/ui/Switch/Switch'
import { useRemote } from '@/hooks/useRemote'
import { acceptUpdatedConsents, consentPdfUrl, getConsents, setConsent } from '../../api/profileApi'
import { useFlash } from '../../hooks/useFlash'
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

interface WordingProps {
  item: ConsentItem
  open: boolean
  bodyId: string
  onToggle: () => void
}

function WordingToggle({ open, bodyId, onToggle }: Omit<WordingProps, 'item'>) {
  return (
    <button type="button" className={styles.more} aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
      {open ? 'Hide' : 'Read'}
      <ChevronDown size={14} aria-hidden className={styles.chevron} data-open={open || undefined} />
    </button>
  )
}

/** The plain summary and the exact wording, shown under the item when opened. */
function Wording({ item, open, bodyId }: Omit<WordingProps, 'onToggle'>) {
  return (
    <Collapse show={open}>
      <div id={bodyId} className={styles.body}>
        {item.summary && <p className={styles.summary}>{item.summary}</p>}
        <p>{item.body}</p>
      </div>
    </Collapse>
  )
}

/** A required consent as a compact tile: tick when given, dashed ring when it still needs confirming. */
function RequiredTile({ item }: { item: ConsentItem }) {
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  const confirmed = item.status === 'given' && !item.outdated
  return (
    <li className={styles.tile} data-state={confirmed ? 'given' : 'needed'}>
      <span className={styles.mark} aria-hidden>
        {confirmed ? <Check size={13} strokeWidth={2.4} /> : <CircleDashed size={15} strokeWidth={1.8} />}
      </span>
      <div className={styles.tileMain}>
        <p className={styles.tileTitle}>{item.title}</p>
        <div className={styles.statusRow}>
          <p className={styles.status}>
            {item.status === 'given' && item.outdated ? `Earlier version (${item.version}) · please confirm` : statusLine(item)}
          </p>
          <WordingToggle open={open} bodyId={bodyId} onToggle={() => setOpen((value) => !value)} />
        </div>
        <Wording item={item} open={open} bodyId={bodyId} />
      </div>
    </li>
  )
}

interface ChoiceRowProps {
  item: ConsentItem
  busy: boolean
  onToggle: (accepted: boolean) => void
}

/** An optional consent: plain summary and an on/off switch that saves at once. */
function ChoiceRow({ item, busy, onToggle }: ChoiceRowProps) {
  const titleId = useId()
  const bodyId = useId()
  const [open, setOpen] = useState(false)
  const given = item.status === 'given'
  return (
    <li className={shared.row}>
      <div className={shared.rowMain}>
        <p id={titleId} className={shared.rowTitle}>
          {item.title}
        </p>
        {item.summary && <p className={shared.text}>{item.summary}</p>}
        <div className={styles.statusRow}>
          <p className={styles.status}>{statusLine(item)}</p>
          <WordingToggle open={open} bodyId={bodyId} onToggle={() => setOpen((value) => !value)} />
        </div>
        <Wording item={{ ...item, summary: null }} open={open} bodyId={bodyId} />
      </div>
      <label className={styles.switchLabel}>
        <span className={styles.switchText}>{given ? 'On' : 'Off'}</span>
        <Switch checked={given} disabled={busy} aria-labelledby={titleId} onChange={(event) => onToggle(event.target.checked)} />
      </label>
    </li>
  )
}

/** G47 consent versions with dates, the full wording, optional consents to give or withdraw (BR-15, BR-17). */
export function ConsentList() {
  const { state, replace, retry } = useRemote(getConsents, 'consents', "We couldn't load your consents.")
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice, clearNotice] = useFlash()

  const run = async (key: string, action: () => Promise<ConsentOverview>, done: string, failure: string) => {
    setBusyKey(key)
    setError(null)
    clearNotice()
    try {
      replace(await action())
      setNotice(done)
    } catch (err) {
      setError(messageFor(err, failure))
    } finally {
      setBusyKey(null)
    }
  }

  const items = state.status === 'ready' ? state.data.items : []
  const required = items.filter((item) => item.required)
  const optional = items.filter((item) => !item.required)
  const needed = required.filter((item) => item.outdated || item.status !== 'given')

  return (
    <ProfileSection
      id="consents"
      icon={ShieldCheck}
      title="Consents"
      description="What you have agreed to, and when. Withdrawing an optional consent never removes your reports or history."
    >
      {state.status === 'loading' && (
        <div className={styles.loading} aria-busy="true">
          <Skeleton height={64} radius="md" />
          <Skeleton height={64} radius="md" />
          <Skeleton height={64} radius="md" />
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
          {needed.length > 0 && (
            <div className={shared.panel}>
              <p className={shared.panelTitle}>
                {needed.some((item) => item.outdated) ? 'The consent wording has been updated' : 'Some required consents need your confirmation'}
              </p>
              <p className={shared.text}>
                Version {state.data.currentVersion} is now in use. Please read the {needed.length === 1 ? 'item' : `${needed.length} items`}{' '}
                marked below and confirm so your care can continue as before.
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

          <div className={styles.group}>
            <div className={styles.groupHead}>
              <h3 className={styles.groupTitle}>Required for your care</h3>
              <Chip tone={needed.length ? 'pending' : 'success'} dot>
                {needed.length ? `${needed.length} to confirm` : 'All given'}
              </Chip>
            </div>
            <ul className={styles.tiles}>
              {required.map((item) => (
                <RequiredTile key={item.key} item={item} />
              ))}
            </ul>
            <p className={shared.fine}>
              To withdraw a required consent, contact the Concierge Desk. They will explain what changes and what HELIXA must keep
              by law.
            </p>
          </div>

          {optional.length > 0 && (
            <div className={styles.group}>
              <div className={styles.groupHead}>
                <h3 className={styles.groupTitle}>Your choices</h3>
              </div>
              <ul className={shared.list}>
                {optional.map((item) => (
                  <ChoiceRow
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
            </div>
          )}

          <Collapse show={Boolean(notice)}>
            <Alert tone="info">{notice}</Alert>
          </Collapse>
          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>

          <div className={styles.footer}>
            <a className={styles.download} href={consentPdfUrl(state.data.currentVersion)} download>
              <Download size={15} aria-hidden />
              Download version {state.data.currentVersion} (PDF)
            </a>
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
          </div>
        </>
      )}
    </ProfileSection>
  )
}

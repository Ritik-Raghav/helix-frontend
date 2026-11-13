import { useState } from 'react'
import { motion } from 'motion/react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Clock, MapPin, Navigation, Phone, RefreshCw, RotateCcw, Users } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { bloodTestTrackingPath, consultationPath, ROUTES } from '@/config/routes'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { acknowledgeChange, downloadCalendarFile } from '../../api/scheduleApi'
import { useScheduleItem } from '../../hooks/useSchedule'
import { GROUP_LABELS, statusOf, toneOf } from '../../model/categories'
import { formatTime, weekdayLong, zoneLabel } from '../../model/dates'
import type { ScheduleDetail } from '../../model/types'
import tone from '../../components/tone/tone.module.css'
import styles from './ScheduleItemPage.module.css'

const when = (iso: string) => `${weekdayLong(new Date(iso))}, ${formatTime(iso)}`

function safeBack(value: string | null) {
  return value && value.startsWith(ROUTES.schedule) ? value : ROUTES.schedule
}

function Detail({ initial, back }: { initial: ScheduleDetail; back: string }) {
  const [item, setItem] = useState(initial)
  const [busy, setBusy] = useState<'ack' | 'ics' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const status = statusOf(item.status)
  const directions = item.location.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location.address)}`
    : null

  const acknowledge = async () => {
    setBusy('ack')
    setError(null)
    try {
      setItem(await acknowledgeChange(item.id))
    } catch {
      setError("We couldn't save that. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const addToCalendar = async () => {
    setBusy('ics')
    setError(null)
    try {
      await downloadCalendarFile(item.id, item.title)
    } catch {
      setError("We couldn't create the calendar file. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <motion.div className={styles.page} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
      <title>{`${item.title} · HELIXA`}</title>

      <Reveal>
        <ButtonLink to={back} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          Schedule
        </ButtonLink>
      </Reveal>

      <motion.header className={cx(styles.header, tone.tone)} data-tone={toneOf(item)} variants={fadeUp}>
        <div className={styles.chips}>
          <span className={styles.badge}>{GROUP_LABELS[item.group]}</span>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
        </div>
        <h1 className={styles.title}>{item.title}</h1>
        <p className={styles.when}>
          <Clock size={16} strokeWidth={1.7} aria-hidden />
          {when(item.startsAt)}–{formatTime(item.endsAt)} {zoneLabel(new Date(item.startsAt))}
        </p>
      </motion.header>

      {item.changes.length > 0 && (
        <Reveal>
          <div className={styles.changed} role="status">
            <RefreshCw size={17} strokeWidth={1.8} className={styles.changedIcon} aria-hidden />
            <div className={styles.changedBody}>
              <p className={styles.changedTitle}>This appointment has changed</p>
              <ul>
                {item.changes.map((change) => (
                  <li key={change.id}>
                    {change.previousStartsAt !== change.newStartsAt && (
                      <>
                        Moved from {when(change.previousStartsAt)} to {when(change.newStartsAt)}.{' '}
                      </>
                    )}
                    {change.newLocation && change.newLocation !== change.previousLocation && <>Now at {change.newLocation}. </>}
                    {change.reason}
                  </li>
                ))}
              </ul>
              <div>
                <Button size="sm" variant="secondary" loading={busy === 'ack'} onClick={acknowledge} iconStart={<Check size={15} aria-hidden />}>
                  Got it
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      )}

      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>

      <div className={styles.layout}>
        <div className={styles.main}>
          <Card accent className={styles.card}>
            <dl className={styles.details}>
              {item.group === 'consultation' ? (
                <div>
                  <dt>Where</dt>
                  <dd>Video, in the HELIXA website or app{item.practitionerName ? ` · ${item.practitionerName}` : ''}</dd>
                </div>
              ) : (
                (item.location.name || item.location.address) && (
                  <div>
                    <dt>Where</dt>
                    <dd>
                      {item.location.name}
                      {item.location.name && item.location.address && <br />}
                      {item.location.address}
                    </dd>
                  </div>
                )
              )}
              {item.location.meetingPoint && (
                <div>
                  <dt>Meeting point</dt>
                  <dd>{item.location.meetingPoint}</dd>
                </div>
              )}
              {item.responsibleTeam && (
                <div>
                  <dt>Arranged by</dt>
                  <dd>{item.responsibleTeam}</dd>
                </div>
              )}
              {item.assignee && (
                <div>
                  <dt>With</dt>
                  <dd>
                    {item.assignee.name}
                    {item.assignee.phone && (
                      <>
                        <br />
                        <a href={`tel:${item.assignee.phone}`} className={styles.link}>
                          {item.assignee.phone}
                        </a>
                      </>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt>Cost</dt>
                <dd>
                  {item.included
                    ? 'Included'
                    : item.price
                      ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: item.price.currency }).format(item.price.minor / 100)
                      : 'Charged separately'}
                </dd>
              </div>
              {item.reference && (
                <div>
                  <dt>Reference</dt>
                  <dd>{item.reference}</dd>
                </div>
              )}
            </dl>

            <div className={styles.actions}>
              {item.link?.kind === 'consultation' && (
                <ButtonLink to={consultationPath(item.link.id)} size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
                  Open consultation
                </ButtonLink>
              )}
              {item.link?.kind === 'bloodTest' && (
                <ButtonLink to={bloodTestTrackingPath(item.link.id)} size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
                  Track blood test
                </ButtonLink>
              )}
              {item.status !== 'completed' && item.status !== 'missed' && (
                <Button variant="secondary" size="sm" loading={busy === 'ics'} onClick={addToCalendar} iconStart={<CalendarPlus size={15} aria-hidden />}>
                  Add to calendar
                </Button>
              )}
              {directions && (
                <ButtonLink to={directions} target="_blank" rel="noreferrer" variant="ghost" size="sm" iconStart={<Navigation size={15} aria-hidden />}>
                  Get directions
                </ButtonLink>
              )}
            </div>
          </Card>

          {item.description && (
            <Card className={styles.card}>
              <h2 className={styles.cardTitle}>About</h2>
              <p className={styles.text}>{item.description}</p>
            </Card>
          )}
        </div>

        <aside className={styles.aside}>
          {item.preparation.length > 0 && (
            <Card tone="ivory" className={styles.card}>
              <h2 className={styles.cardTitle}>Before you go</h2>
              <ul className={styles.prep}>
                {item.preparation.map((step) => (
                  <li key={step}>
                    <span className={styles.dot} aria-hidden />
                    {step}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card tone="ivory" className={styles.card}>
            <h2 className={styles.cardTitle}>Need to change something?</h2>
            <p className={styles.text}>
              {item.group === 'consultation'
                ? 'Consultations can be moved or cancelled from the consultation page up to 24 hours before.'
                : 'The Concierge Desk can help with any change to this appointment.'}
            </p>
            <ButtonLink to={ROUTES.support} variant="ghost" size="sm" iconStart={<Users size={15} aria-hidden />}>
              Contact the Concierge Desk
            </ButtonLink>
          </Card>
        </aside>
      </div>

      {item.group !== 'consultation' && (item.location.name || item.location.address) && !directions && (
        <p className={styles.fine}>
          <MapPin size={13} aria-hidden /> Exact address details are confirmed by the provider before the visit.
        </p>
      )}
      {item.assignee?.phone && (
        <p className={styles.fine}>
          <Phone size={13} aria-hidden /> Running late or can't make it? Call the number above or the Concierge Desk.
        </p>
      )}
    </motion.div>
  )
}

/** G38: one appointment, activity or reminder in the schedule. */
export function ScheduleItemPage() {
  const { appointmentId = '' } = useParams()
  const [params] = useSearchParams()
  const back = safeBack(params.get('back'))
  const { state, retry } = useScheduleItem(appointmentId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading appointment">
        <Skeleton width="8rem" height="2.75rem" radius="pill" />
        <Skeleton width="22rem" height="3rem" />
        <Skeleton height="16rem" radius="lg" />
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <Reveal className={styles.error}>
        <Alert tone="error">{state.message}</Alert>
        <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
          Try again
        </Button>
      </Reveal>
    )
  }
  return <Detail key={state.data.id} initial={state.data} back={back} />
}

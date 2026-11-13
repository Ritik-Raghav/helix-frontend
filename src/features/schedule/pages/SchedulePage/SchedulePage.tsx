import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { CalendarDays, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { useAppSession } from '@/features/app/session/useAppSession'
import { useNow } from '@/features/consultations/hooks/useNow'
import { fadeUp, stagger } from '@/lib/motion'
import { AgendaList } from '../../components/AgendaList/AgendaList'
import { CategoryFilters } from '../../components/CategoryFilters/CategoryFilters'
import { ChangesBanner } from '../../components/ChangesBanner/ChangesBanner'
import { MonthGrid } from '../../components/MonthGrid/MonthGrid'
import { ScheduleToolbar } from '../../components/ScheduleToolbar/ScheduleToolbar'
import { TimeGrid } from '../../components/TimeGrid/TimeGrid'
import { UpcomingPanel } from '../../components/UpcomingPanel/UpcomingPanel'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useSchedule } from '../../hooks/useSchedule'
import { groupsFor } from '../../model/categories'
import { addDays, fromKey, rangeFor, rangeLabel, shift, startOfDay, toKey, zoneLabel } from '../../model/dates'
import type { ScheduleGroup, ScheduleItem, ScheduleView } from '../../model/types'
import styles from './SchedulePage.module.css'

const ALL_VIEWS: readonly { value: ScheduleView; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
]

const UPCOMING_COUNT = 5

const EMPTY: Record<ScheduleView, string> = {
  day: 'Nothing scheduled on this day.',
  week: 'Nothing scheduled this week.',
  month: 'Nothing scheduled this month.',
  agenda: 'Nothing scheduled in the next four weeks.',
}

function parseView(value: string | null, desktop: boolean): ScheduleView {
  if (value === 'day' || value === 'week' || value === 'agenda') return value
  if (value === 'month') return desktop ? 'month' : 'agenda'
  return desktop ? 'week' : 'agenda'
}

/** G37: everything booked for the guest (diagnostics, consultations, therapies, reminders, voyage) in one calendar. */
export function SchedulePage() {
  const { user } = useAppSession()
  const location = useLocation()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const [params, setParams] = useSearchParams()
  const view = parseView(params.get('view'), desktop)
  const dateKey = params.get('date')
  const anchor = useMemo(() => fromKey(dateKey), [dateKey])
  const { start, end } = useMemo(() => rangeFor(view, anchor), [view, anchor])
  const { state, retry } = useSchedule(start, end)
  const [today] = useState(() => startOfDay(new Date()))
  const upcoming = useSchedule(today, addDays(today, 28))
  const now = useNow(60_000)
  const [hidden, setHidden] = useState<ReadonlySet<ScheduleGroup>>(new Set())
  const groups = groupsFor(user.route)
  const back = `${location.pathname}${location.search}`

  const go = (next: { view?: ScheduleView; date?: Date }) =>
    setParams(
      (current) => {
        const copy = new URLSearchParams(current)
        copy.set('view', next.view ?? view)
        copy.set('date', toKey(next.date ?? anchor))
        return copy
      },
      { replace: true },
    )

  const visible = (items: ScheduleItem[]) => items.filter((item) => !hidden.has(item.group))
  const toggle = (group: ScheduleGroup) =>
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })

  const items = state.status === 'ready' ? visible(state.data.items) : []
  const upcomingItems =
    upcoming.state.status === 'ready'
      ? visible(upcoming.state.data.items)
          .filter((item) => new Date(item.endsAt).getTime() > now && item.status !== 'missed')
          .slice(0, UPCOMING_COUNT)
      : []
  const pendingChanges = state.status === 'ready' ? state.data.pendingChanges : 0
  const showPanel = desktop && (view === 'week' || view === 'month')

  return (
    <motion.div className={styles.page} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
      <title>Schedule · HELIXA</title>

      <motion.header className={styles.header} variants={fadeUp}>
        <h1 className={styles.title}>Schedule</h1>
        <p className={styles.lead}>
          Your diagnostics, consultations and reminders in one place. Times are in your local time ({zoneLabel()}).
        </p>
      </motion.header>

      <motion.div className={styles.controls} variants={fadeUp}>
        <ScheduleToolbar
          views={desktop ? ALL_VIEWS : ALL_VIEWS.filter((option) => option.value !== 'month')}
          view={view}
          onView={(next) => go({ view: next })}
          label={rangeLabel(view, anchor)}
          onPrevious={() => go({ date: shift(view, anchor, -1) })}
          onNext={() => go({ date: shift(view, anchor, 1) })}
          onToday={() => go({ date: new Date() })}
        />
        <CategoryFilters groups={groups} hidden={hidden} onToggle={toggle} />
      </motion.div>

      {pendingChanges > 0 && (
        <Reveal>
          <ChangesBanner count={pendingChanges} />
        </Reveal>
      )}

      <div className={showPanel ? styles.withPanel : undefined}>
        <motion.div className={styles.main} variants={fadeUp}>
          {state.status === 'loading' && (
            <div aria-busy="true" aria-label="Loading your schedule" className={styles.loading}>
              <Skeleton height="3.5rem" radius="lg" />
              <Skeleton height="18rem" radius="lg" />
            </div>
          )}
          {state.status === 'error' && (
            <div className={styles.error}>
              <Alert tone="error">{state.message}</Alert>
              <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
                Try again
              </Button>
            </div>
          )}
          {state.status === 'ready' && view === 'agenda' && items.length > 0 && (
            <AgendaList items={items} now={now} back={back} />
          )}
          {state.status === 'ready' && view === 'agenda' && items.length === 0 && (
            <Card tone="ivory" className={styles.empty}>
              <CalendarDays size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
              <p className={styles.emptyTitle}>{EMPTY.agenda}</p>
              <p className={styles.emptyText}>
                Appointments appear here as they are booked: your blood test visit, consultations and, for Voyage guests,
                onboard activities.
              </p>
              <ButtonLink to={ROUTES.consultations} variant="secondary" size="sm">
                Book a consultation
              </ButtonLink>
            </Card>
          )}
          {state.status === 'ready' && (view === 'week' || view === 'day') && (
            <>
              <TimeGrid
                start={start}
                days={view === 'week' ? 7 : 1}
                items={items}
                now={now}
                back={back}
                onPickDay={(day) => go({ view: 'day', date: day })}
              />
              {items.length === 0 && <p className={styles.none}>{EMPTY[view]}</p>}
            </>
          )}
          {state.status === 'ready' && view === 'month' && (
            <>
              <MonthGrid
                start={start}
                end={end}
                month={anchor.getMonth()}
                items={items}
                now={now}
                back={back}
                onPickDay={(day) => go({ view: 'day', date: day })}
              />
              {items.length === 0 && <p className={styles.none}>{EMPTY.month}</p>}
            </>
          )}
        </motion.div>

        {showPanel && <UpcomingPanel items={upcomingItems} now={now} back={back} />}
      </div>
    </motion.div>
  )
}

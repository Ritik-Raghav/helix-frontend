import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, Hourglass, Package, RotateCcw, Watch } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ringMetricPath, ringTrackingPath, ROUTES } from '@/config/routes'
import { useNow } from '@/features/consultations/hooks/useNow'
import { FilterTabs } from '@/features/results/components/FilterTabs/FilterTabs'
import { fadeUp, stagger } from '@/lib/motion'
import { ConnectGuide } from '../../components/ConnectGuide/ConnectGuide'
import { ConnectionBar } from '../../components/ConnectionBar/ConnectionBar'
import { MetricTile } from '../../components/MetricTile/MetricTile'
import { RingDisclaimer } from '../../components/RingDisclaimer/RingDisclaimer'
import { TrendPanel } from '../../components/TrendPanel/TrendPanel'
import { useRingOverview } from '../../hooks/useRing'
import { METRICS, metricFromSlug, metricSlug } from '../../model/metrics'
import type { RangeDays, RingMetric, RingOverview } from '../../model/types'
import styles from './RingPage.module.css'

const VIEWS = [
  { value: 'today', label: 'Today' },
  { value: 'trends', label: 'Trends' },
] as const

const localToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function StateCard({ icon: Icon, title, text, action }: { icon: typeof Watch; title: string; text: string; action?: ReactNode }) {
  return (
    <Card tone="ivory" className={styles.state}>
      <Icon size={22} strokeWidth={1.4} className={styles.stateIcon} aria-hidden />
      <p className={styles.stateTitle}>{title}</p>
      <p className={styles.text}>{text}</p>
      {action}
    </Card>
  )
}

function Connected({ ring }: { ring: RingOverview }) {
  const now = useNow(60_000)
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'trends' ? 'trends' : 'today'
  const available = ring.today.map((item) => item.metric)
  const requested = metricFromSlug(params.get('metric') ?? undefined)
  const metric: RingMetric = requested && available.includes(requested) ? requested : (available[0] ?? 'SLEEP_DURATION')
  const days = ([7, 30, 90, 365] as const).find((value) => `${value}` === params.get('days')) ?? 30

  const update = (patch: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(patch).forEach(([key, value]) => next.set(key, value))
        return next
      },
      { replace: true },
    )

  const freshness = ring.connection?.freshness
  return (
    <>
      <ConnectionBar ring={ring} now={now} />
      {freshness === 'stale' && (
        <Alert tone="info">Your ring hasn’t synced for over a day, so this may be out of date. Open the HELIXA app to sync.</Alert>
      )}
      {freshness === 'old' && (
        <Alert tone="error">
          Your ring hasn’t synced for over three days. Open the HELIXA app near your ring; it keeps only a few days of data.
        </Alert>
      )}

      {ring.daysWithData === 0 ? (
        <StateCard
          icon={Hourglass}
          title="Your first data is on its way"
          text="Wear your ring tonight. Sleep, heart rate and HRV appear after the app syncs in the morning."
        />
      ) : (
        <motion.section className={styles.section} variants={stagger(0.06)} aria-label="Your ring data">
          <motion.div variants={fadeUp}>
            <FilterTabs options={VIEWS} value={view} onChange={(value) => update({ view: value })} label="View" />
          </motion.div>

          {view === 'today' ? (
            <motion.ul className={styles.tiles} variants={stagger(0.05)} initial="hidden" animate="visible">
              {ring.today.map((item) => (
                <MetricTile key={item.metric} item={item} today={localToday()} />
              ))}
            </motion.ul>
          ) : (
            <Card className={styles.trends}>
              <div className={styles.trendHead}>
                <label className={styles.selectLabel}>
                  <span>Measure</span>
                  <select
                    className={styles.select}
                    value={metric}
                    onChange={(event) => update({ metric: metricSlug(event.target.value as RingMetric) })}
                  >
                    {available.map((key) => (
                      <option key={key} value={key}>
                        {METRICS[key]?.label ?? key}
                      </option>
                    ))}
                  </select>
                </label>
                <ButtonLink to={ringMetricPath(metric)} variant="ghost" size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
                  Full detail
                </ButtonLink>
              </div>
              <TrendPanel key={metric} metric={metric} days={days as RangeDays} onDays={(value) => update({ days: `${value}` })} />
            </Card>
          )}
        </motion.section>
      )}
    </>
  )
}

/** G20 + G21: ring status, how to connect it, and the data it has synced. */
export function RingPage() {
  const { state, retry } = useRingOverview()

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Monitoring ring · HELIXA</title>
      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.h1 className={styles.title} variants={fadeUp}>
          Monitoring ring
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          Your sleep, activity, resting heart rate and HRV, compared with your own usual range.
        </motion.p>
      </motion.header>

      {state.status === 'loading' && (
        <div className={styles.loading} aria-busy="true" aria-label="Loading your ring">
          <Skeleton height="3.5rem" radius="lg" />
          <div className={styles.tiles}>
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} height="9rem" radius="lg" />
            ))}
          </div>
        </div>
      )}
      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}
      {state.status === 'ready' && (
        <>
          {state.data.state === 'connected' && <Connected ring={state.data} />}
          {(state.data.state === 'not_connected' || state.data.state === 'disconnected') && (
            <section className={styles.section} aria-labelledby="connect-title">
              <h2 id="connect-title" className={styles.sectionTitle}>
                Connect your ring
              </h2>
              <ConnectGuide reconnect={state.data.state === 'disconnected'} />
            </section>
          )}
          {state.data.state === 'on_its_way' && state.data.order && (
            <StateCard
              icon={Package}
              title="Your ring is on its way"
              text="Once it arrives, you’ll connect it with the HELIXA app and your data will appear here."
              action={
                <ButtonLink to={ringTrackingPath(state.data.order.id)} size="sm" variant="secondary">
                  Track your ring
                </ButtonLink>
              }
            />
          )}
          {state.data.state === 'no_order' && (
            <StateCard
              icon={Watch}
              title="No ring on your account yet"
              text="Your HELIXA monitoring ring is ordered during registration. If you expected one, the Concierge Desk can help."
              action={
                <ButtonLink to={ROUTES.support} size="sm" variant="secondary">
                  Contact the Concierge Desk
                </ButtonLink>
              }
            />
          )}
        </>
      )}

      <RingDisclaimer />
    </motion.div>
  )
}

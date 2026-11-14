import { useState } from 'react'
import { motion } from 'motion/react'
import { Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { fadeUp, stagger } from '@/lib/motion'
import { RingDisclaimer } from '../../components/RingDisclaimer/RingDisclaimer'
import { TrendPanel } from '../../components/TrendPanel/TrendPanel'
import { useMetricHistory } from '../../hooks/useRing'
import { formatDay, formatValue, METRICS, metricFromSlug, timeAgo } from '../../model/metrics'
import type { RangeDays, RingMetric } from '../../model/types'
import styles from './RingMetricPage.module.css'

const RECENT_DAYS = 14

function Recent({ metric }: { metric: RingMetric }) {
  const { state, retry } = useMetricHistory(metric, 30)
  if (state.status === 'loading') return <Skeleton height="12rem" radius="lg" />
  if (state.status === 'error') {
    return (
      <div className={styles.error}>
        <Alert tone="error">{state.message}</Alert>
        <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
          Try again
        </Button>
      </div>
    )
  }
  const recent = [...state.data.points].reverse().slice(0, RECENT_DAYS)
  const { baseline, unit, source } = state.data
  return (
    <>
      {recent.length ? (
        <table className={styles.table}>
          <caption className="sr-only">Recent days</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((point) => (
              <tr key={point.date}>
                <td>{formatDay(point.date)}</td>
                <td>{formatValue(metric, point.value, unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className={styles.text}>No recent days.</p>
      )}
      <p className={styles.fine}>
        {baseline
          ? `Your usual range: ${formatValue(metric, baseline.low, unit)} to ${formatValue(metric, baseline.high, unit)} (last 28 days). `
          : 'Your usual range appears after seven days of data. '}
        Source: {source.name}
        {source.lastSyncAt ? `, last synced ${timeAgo(source.lastSyncAt)}` : ''}.
      </p>
    </>
  )
}

/** G21 metric detail: full history, the usual range, a plain explanation and the data source. */
export function RingMetricPage() {
  const { metric: slug } = useParams()
  const metric = metricFromSlug(slug)
  const [days, setDays] = useState<RangeDays>(30)
  if (!metric) return <Navigate to={ROUTES.ring} replace />
  const info = METRICS[metric]!
  const Icon = info.icon

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${info.label} · HELIXA`}</title>
      <Reveal>
        <ButtonLink to={`${ROUTES.ring}?view=trends`} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          Monitoring ring
        </ButtonLink>
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.p className={styles.eyebrow} variants={fadeUp}>
          <Icon size={14} strokeWidth={1.8} aria-hidden /> Monitoring ring
        </motion.p>
        <motion.h1 className={styles.title} variants={fadeUp}>
          {info.label}
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {info.about}
        </motion.p>
      </motion.header>

      <div className={styles.layout}>
        <Card accent className={styles.card}>
          <TrendPanel key={metric} metric={metric} days={days} onDays={setDays} />
        </Card>
        <Card tone="ivory" className={styles.card} aria-labelledby="recent-title">
          <h2 id="recent-title" className={styles.cardTitle}>
            Recent days
          </h2>
          <Recent metric={metric} />
        </Card>
      </div>

      <RingDisclaimer />
    </motion.div>
  )
}

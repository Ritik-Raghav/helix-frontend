import { RotateCcw } from 'lucide-react'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { FilterTabs } from '@/features/results/components/FilterTabs/FilterTabs'
import { useMetricHistory } from '../../hooks/useRing'
import { formatValue, METRICS } from '../../model/metrics'
import type { RangeDays, RingMetric } from '../../model/types'
import { TrendChart } from '../TrendChart/TrendChart'
import styles from './TrendPanel.module.css'

const RANGES: readonly { value: `${RangeDays}`; label: string }[] = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '12 months' },
]

interface TrendPanelProps {
  metric: RingMetric
  days: RangeDays
  onDays: (days: RangeDays) => void
}

/** Range tabs, the chart against the usual range, and average / lowest / highest for the period. */
export function TrendPanel({ metric, days, onDays }: TrendPanelProps) {
  const { state, retry } = useMetricHistory(metric, days)
  const label = METRICS[metric]?.label ?? metric

  return (
    <div className={styles.panel}>
      <FilterTabs options={RANGES} value={`${days}`} onChange={(value) => onDays(Number(value) as RangeDays)} label="Period" />
      {state.status === 'loading' && <Skeleton height="16rem" radius="lg" />}
      {state.status === 'error' && (
        <div className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </div>
      )}
      {state.status === 'ready' &&
        (state.data.points.length ? (
          <>
            <TrendChart metric={metric} unit={state.data.unit} points={state.data.points} baseline={state.data.baseline} label={label} />
            {state.data.summary && (
              <dl className={styles.summary}>
                {(
                  [
                    ['Average', state.data.summary.average],
                    ['Lowest', state.data.summary.min],
                    ['Highest', state.data.summary.max],
                  ] as const
                ).map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{formatValue(metric, value, state.data.unit)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </>
        ) : (
          <p className={styles.none}>No {label.toLowerCase()} data for this period yet.</p>
        ))}
    </div>
  )
}

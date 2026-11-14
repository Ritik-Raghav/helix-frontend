import { useCallback, useId, useState } from 'react'
import { formatAxis, formatShortDay, formatValue } from '../../model/metrics'
import type { Baseline, RingMetric } from '../../model/types'
import styles from './TrendChart.module.css'

interface TrendChartProps {
  metric: RingMetric
  unit: string
  points: { date: string; value: number }[]
  baseline: Baseline | null
  label: string
}

const DEFAULT_WIDTH = 640
const PAD = { top: 16, right: 12, bottom: 28, left: 44 }

/** Draws at the real width, so axis text stays 11px on phones instead of being scaled down. */
function useWidth() {
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return
    const measure = () => setWidth(Math.max(260, Math.round(element.getBoundingClientRect().width)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  return [ref, width] as const
}

/** Daily values as a line, with the guest's usual range as a band behind it (PRD §10.3 personal baseline). */
export function TrendChart({ metric, unit, points, baseline, label }: TrendChartProps) {
  const titleId = useId()
  const [figureRef, WIDTH] = useWidth()
  const HEIGHT = WIDTH < 480 ? 200 : 240
  if (points.length === 0) return null

  const values = points.map((point) => point.value)
  const lows = baseline ? [baseline.low, baseline.high] : []
  let min = Math.min(...values, ...lows)
  let max = Math.max(...values, ...lows)
  if (min === max) {
    min -= 1
    max += 1
  }
  const span = max - min
  min -= span * 0.12
  max += span * 0.12

  const innerW = WIDTH - PAD.left - PAD.right
  const innerH = HEIGHT - PAD.top - PAD.bottom
  const first = new Date(`${points[0]!.date}T00:00:00Z`).getTime()
  const last = new Date(`${points.at(-1)!.date}T00:00:00Z`).getTime()
  const x = (date: string) =>
    PAD.left + (last === first ? innerW / 2 : ((new Date(`${date}T00:00:00Z`).getTime() - first) / (last - first)) * innerW)
  const y = (value: number) => PAD.top + (1 - (value - min) / (max - min)) * innerH

  // Break the line where days are missing (more than one day apart), so gaps aren't drawn over.
  const segments: { date: string; value: number }[][] = []
  points.forEach((point, index) => {
    const previous = points[index - 1]
    const gap = previous && new Date(`${point.date}T00:00:00Z`).getTime() - new Date(`${previous.date}T00:00:00Z`).getTime() > 86_400_000 * 1.5
    if (!previous || gap) segments.push([point])
    else segments.at(-1)!.push(point)
  })
  const path = (segment: { date: string; value: number }[]) =>
    segment.map((point, index) => `${index ? 'L' : 'M'}${x(point.date).toFixed(1)},${y(point.value).toFixed(1)}`).join(' ')

  const ticks = [min + (max - min) * 0.15, min + (max - min) * 0.5, min + (max - min) * 0.85]
  const dateTicks = points.length > 2 ? [points[0]!, points[Math.floor(points.length / 2)]!, points.at(-1)!] : points
  const showDots = points.length <= (WIDTH < 480 ? 14 : 31)
  const latest = points.at(-1)!

  return (
    <figure ref={figureRef} className={styles.figure}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.svg} role="img" aria-labelledby={titleId}>
        <title id={titleId}>
          {`${label}: ${points.length} days, latest ${formatValue(metric, latest.value, unit)}${
            baseline ? `, usual range ${formatValue(metric, baseline.low, unit)} to ${formatValue(metric, baseline.high, unit)}` : ''
          }`}
        </title>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} className={styles.grid} />
            <text x={PAD.left - 8} y={y(tick)} className={styles.axis} textAnchor="end" dominantBaseline="middle">
              {formatAxis(metric, tick, unit)}
            </text>
          </g>
        ))}
        {baseline && (
          <>
            <rect
              x={PAD.left}
              width={innerW}
              y={y(baseline.high)}
              height={Math.max(1, y(baseline.low) - y(baseline.high))}
              className={styles.band}
            />
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(baseline.median)} y2={y(baseline.median)} className={styles.median} />
          </>
        )}
        {segments.map((segment) => (
          <path key={segment[0]!.date} d={path(segment)} className={styles.line} />
        ))}
        {showDots &&
          points.map((point) => <circle key={point.date} cx={x(point.date)} cy={y(point.value)} r={3} className={styles.dot} />)}
        <circle cx={x(latest.date)} cy={y(latest.value)} r={5} className={styles.latest} />
        {dateTicks.map((point, index) => (
          <text
            key={point.date}
            x={x(point.date)}
            y={HEIGHT - 8}
            className={styles.axis}
            textAnchor={index === 0 ? 'start' : index === dateTicks.length - 1 ? 'end' : 'middle'}
          >
            {formatShortDay(point.date)}
          </text>
        ))}
      </svg>
      {baseline && (
        <figcaption className={styles.legend}>
          <span className={styles.legendBand} aria-hidden /> Your usual range (last 28 days)
          <span className={styles.legendMedian} aria-hidden /> Your typical value
        </figcaption>
      )}
    </figure>
  )
}

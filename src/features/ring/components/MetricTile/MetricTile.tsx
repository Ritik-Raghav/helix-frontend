import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ringMetricPath } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import { formatDay, formatValue, METRICS, POSITION_TEXT } from '../../model/metrics'
import type { TodayMetric } from '../../model/types'
import styles from './MetricTile.module.css'

/** One of today's measures: value, the day it belongs to, and where it sits against the guest's usual range. */
export function MetricTile({ item, today }: { item: TodayMetric; today: string }) {
  const info = METRICS[item.metric]
  if (!info) return null
  const Icon = info.icon
  return (
    <motion.li variants={fadeUp}>
      <Link to={ringMetricPath(item.metric)} className={styles.tile}>
        <span className={styles.head}>
          <span className={styles.icon} aria-hidden>
            <Icon size={16} strokeWidth={1.7} />
          </span>
          <span className={styles.label}>{info.label}</span>
          <ArrowRight size={14} className={styles.arrow} aria-hidden />
        </span>
        <span className={styles.value}>{formatValue(item.metric, item.value, item.unit)}</span>
        <span className={styles.foot}>
          {item.position ? (
            <span className={styles.position} data-position={item.position}>
              {POSITION_TEXT[item.position]}
            </span>
          ) : (
            <span className={styles.position}>Usual range after 7 nights</span>
          )}
          {item.date !== today && <span className={styles.date}>{formatDay(item.date)}</span>}
        </span>
      </Link>
    </motion.li>
  )
}

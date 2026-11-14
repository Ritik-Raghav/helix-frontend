import { motion } from 'motion/react'
import { BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, RefreshCw, ShieldCheck } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp } from '@/lib/motion'
import { timeAgo } from '../../model/metrics'
import type { RingOverview } from '../../model/types'
import styles from './ConnectionBar.module.css'

function Battery({ device }: { device: NonNullable<RingOverview['device']> }) {
  if (device.charging) {
    return (
      <span className={styles.fact}>
        <BatteryCharging size={16} aria-hidden /> Charging
      </span>
    )
  }
  if (device.batteryPercent === null) return null
  const Icon = device.batteryPercent > 60 ? BatteryFull : device.batteryPercent > 25 ? BatteryMedium : BatteryLow
  return (
    <span className={styles.fact} data-low={device.batteryPercent <= 15 || undefined}>
      <Icon size={16} aria-hidden /> {device.batteryPercent}%
    </span>
  )
}

/** Header strip: connection, last sync (freshness), battery and who can see the data. */
export function ConnectionBar({ ring, now }: { ring: RingOverview; now: number }) {
  const { connection, device } = ring
  const fresh = connection?.freshness ?? 'none'
  return (
    <motion.div className={styles.bar} variants={fadeUp}>
      <Chip tone={fresh === 'fresh' ? 'success' : fresh === 'stale' ? 'pending' : 'urgent'} dot>
        {fresh === 'fresh' ? 'Connected' : fresh === 'stale' ? 'Out of date' : 'Not syncing'}
      </Chip>
      {connection?.lastSyncAt && (
        <span className={styles.fact}>
          <RefreshCw size={14} aria-hidden /> Last sync {timeAgo(connection.lastSyncAt, now)}
        </span>
      )}
      {device && <Battery device={device} />}
      {device?.model && <span className={styles.fact}>{device.model}</span>}
      <span className={styles.fact}>
        <ShieldCheck size={14} aria-hidden /> {ring.shared ? 'Shared with your HELIXA team' : 'Visible to you'}
      </span>
    </motion.div>
  )
}

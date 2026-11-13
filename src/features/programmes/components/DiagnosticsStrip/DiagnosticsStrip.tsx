import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Droplet, ScanLine, Watch, type LucideIcon } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { bloodTestTrackingPath, ringTrackingPath } from '@/config/routes'
import { bloodTestCopy, ringCopy, SCAN_COPY, type StatusCopy } from '@/features/dashboard/model/statusCopy'
import { fadeUp } from '@/lib/motion'
import type { ProgrammesHub } from '../../model/types'
import styles from './DiagnosticsStrip.module.css'

interface Item {
  label: string
  icon: LucideIcon
  copy: StatusCopy
  to: string | null
}

/** The diagnostics both programmes share (G30). */
export function DiagnosticsStrip({ diagnostics }: { diagnostics: ProgrammesHub['diagnostics'] }) {
  const { bloodTest, ring } = diagnostics
  const items: Item[] = [
    {
      label: 'Blood test',
      icon: Droplet,
      copy: bloodTestCopy(bloodTest ? { status: bloodTest.status, reportId: null } : null),
      to: bloodTest ? bloodTestTrackingPath(bloodTest.id) : null,
    },
    { label: 'Scan', icon: ScanLine, copy: SCAN_COPY, to: null },
    {
      label: 'Monitoring ring',
      icon: Watch,
      copy: ringCopy(ring ? { status: ring.status, size: null, sizingKit: false } : null),
      to: ring ? ringTrackingPath(ring.id) : null,
    },
  ]

  return (
    <motion.ul className={styles.strip} variants={fadeUp} aria-label="Shared diagnostics">
      {items.map(({ label, icon: Icon, copy, to }) => {
        const body = (
          <>
            <span className={styles.icon} aria-hidden>
              <Icon size={17} strokeWidth={1.6} />
            </span>
            <span className={styles.label}>{label}</span>
            <Chip tone={copy.tone} dot>
              {copy.chip}
            </Chip>
          </>
        )
        return (
          <li key={label}>
            {to ? (
              <Link to={to} className={styles.item}>
                {body}
              </Link>
            ) : (
              <div className={styles.item}>{body}</div>
            )}
          </li>
        )
      })}
    </motion.ul>
  )
}

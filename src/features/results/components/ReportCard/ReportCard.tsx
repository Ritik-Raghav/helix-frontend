import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, Droplet, FileText, ScanLine, Ship, Watch, type LucideIcon } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { reportPath } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import { formatDate, REPORT_TYPE_LABEL, REVIEW_STATUS } from '../../model/labels'
import type { ReportSummary } from '../../model/types'
import styles from './ReportCard.module.css'

const ICONS: Record<string, LucideIcon> = { blood: Droplet, scan: ScanLine, onboard: Ship, ring_summary: Watch }

/** One report in the Results hub: what, from whom, when, and its review status. */
export function ReportCard({ report, valueCount }: { report: ReportSummary; valueCount: number }) {
  const Icon = ICONS[report.type] ?? FileText
  const status = REVIEW_STATUS[report.reviewStatus]
  const date = formatDate(report.reportDate) ?? formatDate(report.receivedAt)

  return (
    <motion.li variants={fadeUp}>
      <Link to={reportPath(report.id)} className={styles.card}>
        <span className={styles.icon} aria-hidden>
          <Icon size={20} strokeWidth={1.5} />
        </span>
        <div className={styles.body}>
          <p className={styles.type}>{REPORT_TYPE_LABEL[report.type] ?? 'Report'}</p>
          <h3 className={styles.title}>{report.title}</h3>
          <p className={styles.meta}>
            {[report.source, date, valueCount ? `${valueCount} values` : null].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className={styles.end}>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
          <span className={styles.open}>
            View report
            <ArrowRight size={14} aria-hidden />
          </span>
        </div>
      </Link>
    </motion.li>
  )
}

import { motion } from 'motion/react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Info, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { fadeUp, stagger } from '@/lib/motion'
import { DocumentViewer } from '../../components/DocumentViewer/DocumentViewer'
import { ValuesList } from '../../components/ValuesList/ValuesList'
import { useReport } from '../../hooks/useReport'
import { formatDate, REPORT_TYPE_LABEL, REVIEW_STATUS } from '../../model/labels'
import type { ReportDetail } from '../../model/types'
import styles from './ReportViewerPage.module.css'

function BackLink() {
  return (
    <ButtonLink to={ROUTES.results} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
      Results
    </ButtonLink>
  )
}

function Viewer({ data }: { data: ReportDetail }) {
  const { report, document } = data
  const status = REVIEW_STATUS[report.reviewStatus]
  const facts = [
    ['Issued by', report.source],
    ['Report date', formatDate(report.reportDate)],
    ['Sample received', formatDate(report.collectionDate)],
    ['Reference', report.reference],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${report.title} · HELIXA`}</title>

      <Reveal>
        <BackLink />
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.p className={styles.eyebrow} variants={fadeUp}>
          {REPORT_TYPE_LABEL[report.type] ?? 'Report'}
        </motion.p>
        <motion.div className={styles.titleRow} variants={fadeUp}>
          <h1 className={styles.title}>{report.title}</h1>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
        </motion.div>
        <motion.dl className={styles.facts} variants={fadeUp}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </motion.dl>
      </motion.header>

      {report.reviewStatus !== 'reviewed' && (
        <Reveal className={styles.notice} role="note">
          <Info size={17} strokeWidth={1.7} aria-hidden />
          <p>
            This is your original laboratory report. Your HELIXA professionals' explanation will appear here once they have
            reviewed it. If anything in your results worries you, contact the Concierge Desk. In an emergency, call your
            local emergency number.
          </p>
        </Reveal>
      )}

      <DocumentViewer
        reportId={report.id}
        title={report.title}
        fileName={document?.fileName ?? null}
        sizeBytes={document?.sizeBytes ?? null}
      />
      <ValuesList groups={data.valueGroups} unverifiedCount={data.unverifiedCount} />
    </motion.div>
  )
}

/** G23: one original report, plus the values copied from it. */
export function ReportViewerPage() {
  const { reportId = '' } = useParams()
  const { state, retry } = useReport(reportId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading report">
        <Skeleton width="6rem" height="2.25rem" radius="pill" />
        <Skeleton width="min(30rem, 85%)" height="2.75rem" radius="md" />
        <Skeleton height="32rem" radius="lg" />
      </div>
    )
  }
  if (state.status !== 'ready') {
    return (
      <div className={styles.page}>
        <BackLink />
        <Reveal className={styles.error}>
          <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that report." : state.message}</Alert>
          {state.status === 'error' && (
            <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
              Try again
            </Button>
          )}
        </Reveal>
      </div>
    )
  }
  return <Viewer data={state.data} />
}

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FileText, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { useAppSession } from '@/features/app/session/useAppSession'
import { fadeUp, stagger } from '@/lib/motion'
import { FilterTabs } from '../../components/FilterTabs/FilterTabs'
import { ReportCard } from '../../components/ReportCard/ReportCard'
import { ReviewBanner } from '../../components/ReviewBanner/ReviewBanner'
import { useResults } from '../../hooks/useResults'
import { phaseFilters, type PhaseFilter } from '../../model/labels'
import styles from './ResultsHubPage.module.css'

/** G22: every result the guest has, over time. */
export function ResultsHubPage() {
  const { user } = useAppSession()
  const { state, retry } = useResults()
  const [filter, setFilter] = useState<PhaseFilter>('all')

  const reports = useMemo(() => (state.status === 'ready' ? state.data.reports : []), [state])
  const filters = useMemo(
    () =>
      phaseFilters(user.route).map((option) => ({
        ...option,
        count: option.value === 'all' ? reports.length : reports.filter((r) => r.phase === option.value).length,
      })),
    [user.route, reports],
  )
  const visible = filter === 'all' ? reports : reports.filter((report) => report.phase === filter)

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Results · HELIXA</title>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.h1 className={styles.title} variants={fadeUp}>
          Your results
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          Every laboratory, scan and onboard report in one record. Original reports appear here as soon as they arrive.
        </motion.p>
      </motion.header>

      {state.status === 'loading' && (
        <div className={styles.list} aria-busy="true" aria-label="Loading your results">
          <Skeleton height="2.75rem" width="18rem" radius="pill" />
          <Skeleton height="8rem" radius="lg" />
          <Skeleton height="8rem" radius="lg" />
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
          {state.data.awaitingReview && <ReviewBanner />}
          {!state.data.lab.reachable && (
            <Reveal>
              <Alert tone="info">
                We couldn't check with the laboratory just now, so a newly released result may take a little longer to
                appear.
              </Alert>
            </Reveal>
          )}

          {reports.length > 0 ? (
            <motion.section className={styles.list} variants={stagger(0.06)} aria-label="Reports">
              <Reveal>
                <FilterTabs options={filters} value={filter} onChange={setFilter} label="Filter results" />
              </Reveal>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.length > 0 ? (
                  <motion.ul key={filter} className={styles.cards} variants={stagger(0.06)} initial="hidden" animate="visible">
                    {visible.map((report) => (
                      <ReportCard key={report.id} report={report} valueCount={report.valueCount} />
                    ))}
                  </motion.ul>
                ) : (
                  <motion.p key={`${filter}-empty`} className={styles.none} variants={fadeUp} initial="hidden" animate="visible">
                    No reports here yet.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.section>
          ) : (
            <Card tone="ivory" className={styles.empty}>
              <FileText size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
              <p className={styles.emptyTitle}>Your results will appear here once received</p>
              <p className={styles.emptyText}>
                Original reports from the laboratory and scan clinic arrive here first. Your HELIXA professionals then
                review them with you.
              </p>
            </Card>
          )}
        </>
      )}
    </motion.div>
  )
}

import { motion } from 'motion/react'
import { ClipboardList, Droplet, RefreshCw, RotateCcw, ScanLine, Stethoscope, Video, Watch } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { bloodTestTrackingPath, reportPath, ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { BlueprintCard } from '../components/BlueprintCard/BlueprintCard'
import { DashboardHeader } from '../components/DashboardHeader/DashboardHeader'
import { DashboardSkeleton } from '../components/DashboardSkeleton/DashboardSkeleton'
import { MembershipHero } from '../components/MembershipHero/MembershipHero'
import { ProgrammeCard } from '../components/ProgrammeCard/ProgrammeCard'
import { SectionHeading } from '../components/SectionHeading/SectionHeading'
import { StatusCard } from '../components/StatusCard/StatusCard'
import { VoyageHero } from '../components/VoyageHero/VoyageHero'
import { useDashboard } from '../hooks/useDashboard'
import { bloodTestCopy, reviewCopy, ringCopy, SCAN_COPY, type StatusCopy } from '../model/statusCopy'
import type { DashboardData } from '../model/types'
import styles from './DashboardPage.module.css'

const NOT_YET = (headline: string, text: string, chip = 'Not yet'): StatusCopy => ({ tone: 'neutral', chip, headline, text })

function Dashboard({ data }: { data: DashboardData }) {
  const voyage = data.user.route === 'voyage'
  const { bloodTest, ring } = data.diagnostics

  return (
    <motion.div className={styles.page} variants={stagger(0.12, 0.05)} initial="hidden" animate="visible">
      <title>Home · HELIXA</title>

      <DashboardHeader
        firstName={data.firstName}
        summary={
          voyage
            ? 'Your pre-voyage diagnostics are under way. Here is where everything stands.'
            : 'Your diagnostics are under way. Here is where everything stands.'
        }
      />

      <div className={styles.top}>
        {voyage ? <VoyageHero /> : <MembershipHero />}
        <StatusCard
          icon={Stethoscope}
          label="Clinical review"
          copy={reviewCopy(data.review.status)}
          action={data.review.status !== 'awaiting_results' ? { to: ROUTES.results, label: 'View results' } : undefined}
        />
      </div>

      <motion.section className={styles.section} variants={stagger(0.08)} aria-labelledby="diagnostics-title">
        <SectionHeading
          id="diagnostics-title"
          title="Your diagnostics"
          hint={`Included in your HELIXA ${voyage ? 'package' : 'membership'}.`}
        />
        <div className={styles.cards}>
          <StatusCard
            icon={Droplet}
            label="Blood test"
            copy={bloodTestCopy(bloodTest)}
            meta={bloodTest?.labOrderNumber ? `Laboratory order ${bloodTest.labOrderNumber}` : bloodTest?.reference}
            action={
              bloodTest?.reportId
                ? { to: reportPath(bloodTest.reportId), label: 'View report' }
                : bloodTest && bloodTest.status !== 'draft'
                  ? { to: bloodTestTrackingPath(bloodTest.id), label: 'Track' }
                  : undefined
            }
          />
          <StatusCard icon={ScanLine} label="Scan" copy={SCAN_COPY} />
          <StatusCard icon={Watch} label="Monitoring ring" copy={ringCopy(ring)} meta={ring?.reference} />
        </div>
      </motion.section>

      <motion.section className={styles.section} variants={stagger(0.08)} aria-labelledby="programmes-title">
        <SectionHeading
          id="programmes-title"
          title="Your programmes"
          hint="Both run side by side, linked to the same diagnostics."
        />
        <div className={styles.programmes}>
          {data.programmes.map((programme) => (
            <ProgrammeCard key={programme.type} type={programme.type} status={programme.status} />
          ))}
        </div>
      </motion.section>

      {voyage ? (
        <Reveal>
          <BlueprintCard data={data} />
        </Reveal>
      ) : (
        <motion.section className={styles.section} variants={stagger(0.08)} aria-labelledby="care-title">
          <SectionHeading id="care-title" title="Your care" />
          <div className={styles.cards}>
            <StatusCard
              icon={ClipboardList}
              label="Current plan"
              copy={NOT_YET('No plan yet', 'Your plan is prepared after your HELIXA professionals review your results.', 'Awaiting review')}
            />
            <StatusCard
              icon={Video}
              label="Consultations"
              copy={NOT_YET('None booked yet', 'Your two consultations are arranged once your results have been reviewed.')}
            />
            <StatusCard
              icon={RefreshCw}
              label="Repeat tests"
              copy={NOT_YET('Not yet scheduled', 'Your HELIXA professional sets your repeat-test schedule after your first review.')}
            />
          </div>
        </motion.section>
      )}
    </motion.div>
  )
}

/** G13 (Voyage) and G14 (Non-Voyage): the guest's home. */
export function DashboardPage() {
  const { state, retry } = useDashboard()

  if (state.status === 'loading') return <DashboardSkeleton />
  if (state.status === 'error') {
    return (
      <Reveal className={styles.error}>
        <Alert tone="error">{state.message}</Alert>
        <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
          Try again
        </Button>
      </Reveal>
    )
  }
  return <Dashboard data={state.data} />
}

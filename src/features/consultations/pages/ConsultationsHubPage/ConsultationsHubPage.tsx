import { motion } from 'motion/react'
import { Route, RotateCcw, ShieldCheck } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { fadeUp, stagger } from '@/lib/motion'
import { ConsultationRow } from '../../components/ConsultationRow/ConsultationRow'
import { PractitionerCard } from '../../components/PractitionerCard/PractitionerCard'
import { ProgrammeTrackCard } from '../../components/ProgrammeTrackCard/ProgrammeTrackCard'
import { useConsultationsHub } from '../../hooks/useConsultationsHub'
import { useNow } from '../../hooks/useNow'
import { usePractitioners } from '../../hooks/usePractitioners'
import { bookableTeam, followUpChoice } from '../../model/practitionerChoice'
import type { ConsultationsHub } from '../../model/types'
import styles from './ConsultationsHubPage.module.css'

function Practitioners({ state }: { state: ReturnType<typeof usePractitioners>['state'] }) {
  if (state.status !== 'ready' || state.data.length === 0) return null
  return (
    <motion.section className={styles.section} variants={stagger(0.06)} aria-labelledby="practitioners-title">
      <motion.div className={styles.sectionHead} variants={fadeUp}>
        <h2 id="practitioners-title" className={styles.sectionTitle}>
          Your practitioners
        </h2>
        <p className={styles.sectionHint}>Choose one when you book, or take the first available time.</p>
      </motion.div>
      <div className={styles.practitioners}>
        {state.data.map((practitioner) => (
          <PractitionerCard key={practitioner.id} practitioner={practitioner} />
        ))}
      </div>
    </motion.section>
  )
}

type Directory = ReturnType<typeof usePractitioners>['state']

function Hub({ data, directory }: { data: ConsultationsHub; directory: Directory }) {
  const now = useNow(1000)
  const { rules } = data
  // If the profiles failed to load, assume a programme is bookable; the booking page shows its own empty state.
  const bookable = (programme: string) =>
    directory.status !== 'ready' || directory.data.some((p) => p.programme === programme && p.bookable)
  const choosable = (programme: string) =>
    directory.status === 'ready' && bookableTeam(directory.data, programme).length > 1
  const followUp = (track: ConsultationsHub['tracks'][number]) =>
    directory.status === 'ready' && !track.active
      ? followUpChoice(bookableTeam(directory.data, track.programme), track.previous?.practitioner)
      : null

  return (
    <>
      {data.routeConfirmationDue && (
        <Reveal>
          <div className={styles.routePrompt} role="status">
            <Route size={18} strokeWidth={1.6} className={styles.routeIcon} aria-hidden />
            <div>
              <p className={styles.routeTitle}>Both consultations completed. Confirm your route.</p>
              <p className={styles.routeText}>
                The HELIXA team will be in touch to confirm whether you continue as you registered or change route.
              </p>
            </div>
          </div>
        </Reveal>
      )}

      <motion.section className={styles.tracks} variants={stagger(0.1)} aria-label="Your programmes">
        {data.tracks.map((track) => (
          <ProgrammeTrackCard
            key={track.programme}
            track={track}
            now={now}
            bookable={bookable(track.programme)}
            choosable={choosable(track.programme)}
            followUp={followUp(track)}
          />
        ))}
      </motion.section>

      {!data.routeConfirmationDue && !data.tracks.every((track) => track.initialCompleted) && (
        <Reveal>
          <p className={styles.note}>
            <span className={styles.noteRule} aria-hidden />
            Once both consultations are complete, you will confirm your route with the HELIXA team.
          </p>
        </Reveal>
      )}

      <Practitioners state={directory} />

      <motion.section className={styles.section} variants={stagger(0.06)} aria-labelledby="history-title">
        <motion.h2 id="history-title" className={styles.sectionTitle} variants={fadeUp}>
          Past consultations
        </motion.h2>
        {data.history.length > 0 ? (
          <motion.ul className={styles.history} variants={stagger(0.05)}>
            {data.history.map((consultation) => (
              <ConsultationRow key={consultation.id} consultation={consultation} now={now} />
            ))}
          </motion.ul>
        ) : (
          <motion.p className={styles.none} variants={fadeUp}>
            Your completed consultations will be listed here.
          </motion.p>
        )}
      </motion.section>

      <Reveal>
        <Card tone="ivory" className={styles.rules}>
          <ShieldCheck size={18} strokeWidth={1.6} className={styles.rulesIcon} aria-hidden />
          <ul className={styles.rulesList}>
            <li>Consultations last {rules.durationMinutes} minutes, by secure video in your browser.</li>
            <li>You can join from {rules.joinOpensMinutesBefore} minutes before the start.</li>
            <li>
              Reschedule or cancel up to {rules.changeCutoffHours} hours before (up to {rules.maxReschedules} times).
              After that, the Concierge Desk can help.
            </li>
          </ul>
        </Card>
      </Reveal>
    </>
  )
}

/** G27: the guest's two consultation tracks and their history. */
export function ConsultationsHubPage() {
  const { state, retry } = useConsultationsHub()
  // Requested together with the hub (not after it), and the cards wait for both, so nothing switches once shown.
  const directory = usePractitioners().state
  const loading = state.status === 'loading' || (state.status === 'ready' && directory.status === 'loading')

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Consultations · HELIXA</title>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.h1 className={styles.title} variants={fadeUp}>
          Consultations
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          Two private video consultations, one for each programme: a HELIXA doctor and an Ayurvedic practitioner. Times
          are shown in your local time.
        </motion.p>
      </motion.header>

      {loading && (
        <div className={styles.tracks} aria-busy="true" aria-label="Loading your consultations">
          <Skeleton height="22rem" radius="lg" />
          <Skeleton height="22rem" radius="lg" />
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

      {state.status === 'ready' && !loading && <Hub data={state.data} directory={directory} />}
    </motion.div>
  )
}

import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, FileText, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { ROUTES } from '@/config/routes'
import { EASE_OUT, stagger } from '@/lib/motion'
import { ReviewSectionCard } from '../../components/ReviewSectionCard/ReviewSectionCard'
import { UrgentSafetyNotice } from '../../components/UrgentSafetyNotice/UrgentSafetyNotice'
import { useAssessment } from '../../hooks/useAssessment'
import { useAssessmentSubmit } from '../../hooks/useAssessmentSubmit'
import { formatSize } from '../../model/files'
import { reviewSection } from '../../model/review'
import { triggeredSafetyRules } from '../../model/safety'
import { answerableSections, REVIEW_SECTION_ID, sectionPath } from '../../model/sections'
import styles from './ReviewPage.module.css'

const DOCUMENTS_SECTION_ID = 'medication-allergies'

/** G06-E: every section at a glance, the uploaded documents, a confirmation and Submit. */
export function ReviewPage() {
  const { template, answers, completedSections, documents, submitted, setCurrentSection } = useAssessment()
  const { submit, submitting, error } = useAssessmentSubmit()
  const [confirmed, setConfirmed] = useState(false)

  const sections = answerableSections(template)
  const reviews = sections.map((section) => reviewSection(section, answers, completedSections.has(section.id)))
  const incomplete = reviews.filter((r) => r.status === 'missing' || r.status === 'not-started')
  const ready = incomplete.length === 0
  const urgentRules = triggeredSafetyRules(template, answers)
  const firstIncomplete = incomplete[0]?.section

  useEffect(() => {
    if (!submitted) setCurrentSection(REVIEW_SECTION_ID)
  }, [setCurrentSection, submitted])

  if (submitted && !submitting) return <Navigate to={ROUTES.onboarding.assessmentSubmitted} replace />

  const lastSection = sections[sections.length - 1]

  return (
    <motion.div
      className={styles.review}
      variants={stagger(0.06)}
      initial="hidden"
      animate="visible"
      exit={{
        opacity: 0,
        y: -8,
        transition: { duration: 0.25, ease: EASE_OUT },
      }}
    >
      <title>Review your answers · Your health assessment · HELIXA</title>

      <Reveal className={styles.header}>
        <p className={styles.eyebrow}>Section {String(template.sections.length).padStart(2, '0')}</p>
        <h2 className={styles.title}>Review your answers</h2>
        <p className={styles.description}>
          Check each section before you submit. Your HELIXA professionals read these answers alongside your test results,
          so accuracy matters more than speed.
        </p>
      </Reveal>

      <Reveal>
        <div className={styles.summary} data-ready={ready || undefined}>
          <span className={styles.summaryIcon} aria-hidden>
            {ready ? <CircleCheck size={20} strokeWidth={1.6} /> : <CircleAlert size={20} strokeWidth={1.6} />}
          </span>
          <div className={styles.summaryText}>
            <p className={styles.summaryTitle}>
              {sections.length - incomplete.length} of {sections.length} sections ready
            </p>
            <p className={styles.summaryDetail}>
              {ready
                ? 'Every required answer is in place. You can still edit any section.'
                : incomplete.length === 1
                  ? `${firstIncomplete?.title} still needs a required answer.`
                  : `${incomplete.length} sections still need required answers.`}
            </p>
          </div>
          {firstIncomplete && (
            <Link to={sectionPath(firstIncomplete.id)} className={styles.summaryLink}>
              Complete now
              <ArrowRight size={14} strokeWidth={2} aria-hidden />
            </Link>
          )}
        </div>
      </Reveal>

      <UrgentSafetyNotice rules={urgentRules} />

      <motion.div className={styles.grid} variants={stagger(0.05)}>
        {reviews.map((review, index) => (
          <ReviewSectionCard key={review.section.id} review={review} number={index + 1} />
        ))}
      </motion.div>

      <Card tone="ivory" className={styles.documents} aria-labelledby="review-documents-title">
        <div className={styles.documentsHeader}>
          <h3 id="review-documents-title" className={styles.cardTitle}>
            Uploaded documents
          </h3>
          <Link to={sectionPath(DOCUMENTS_SECTION_ID)} className={styles.inlineLink}>
            {documents.length ? 'Manage' : 'Add documents'}
          </Link>
        </div>
        {documents.length ? (
          <ul className={styles.documentList}>
            {documents.map((doc) => (
              <li key={doc.id}>
                <FileText size={16} strokeWidth={1.6} aria-hidden />
                <span className={styles.fileName}>{doc.fileName}</span>
                <span className={styles.fileSize}>{formatSize(doc.sizeBytes)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>No documents uploaded. This is optional.</p>
        )}
      </Card>

      <Card accent className={styles.confirm} aria-labelledby="review-confirm-title">
        <h3 id="review-confirm-title" className={styles.cardTitle}>
          Before you submit
        </h3>
        <Checkbox
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          disabled={!ready}
          label="I confirm my answers are accurate and complete to the best of my knowledge."
        />
        <p className={styles.privacy}>
          <ShieldCheck size={15} strokeWidth={1.8} aria-hidden />
          Your answers are encrypted and seen only by your authorised HELIXA professionals. After you submit, any changes
          are made as amendments so your professionals can see what changed.
        </p>
      </Card>

      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>

      <div className={styles.bar}>
        <ButtonLink
          variant="ghost"
          size="sm"
          to={sectionPath(lastSection.id)}
          iconStart={<ArrowLeft size={15} aria-hidden />}
        >
          Back
        </ButtonLink>
        <p className={styles.barStatus} aria-live="polite">
          {!ready
            ? 'Complete every required answer to submit'
            : confirmed
              ? 'Ready to submit'
              : 'Please confirm your answers'}
        </p>
        <Button
          onClick={submit}
          disabled={!ready || !confirmed}
          loading={submitting}
          loadingLabel="Submitting your assessment"
          iconEnd={<ArrowRight size={16} aria-hidden />}
        >
          Submit assessment
        </Button>
      </div>

      <p className={styles.safety}>This questionnaire does not provide a diagnosis or emergency monitoring.</p>
    </motion.div>
  )
}

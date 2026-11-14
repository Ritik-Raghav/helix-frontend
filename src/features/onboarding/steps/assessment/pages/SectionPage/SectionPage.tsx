import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Hourglass, Lock } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import { ROUTES } from '@/config/routes'
import { EASE_OUT, stagger } from '@/lib/motion'
import { FollowUpDialog } from '../../components/FollowUpDialog/FollowUpDialog'
import { QuestionRenderer } from '../../components/QuestionRenderer/QuestionRenderer'
import { SectionActions } from '../../components/SectionActions/SectionActions'
import { UrgentSafetyNotice } from '../../components/UrgentSafetyNotice/UrgentSafetyNotice'
import { useAssessment } from '../../hooks/useAssessment'
import { isVisible, missingRequired } from '../../model/evaluate'
import { followUpGroups, followUpIds, type FollowUpGroup } from '../../model/followUps'
import { questionRows } from '../../model/layout'
import { questionIds } from '../../model/questionIds'
import { sectionSafetyRules } from '../../model/safety'
import { REVIEW_SECTION_ID, sectionNeighbours, sectionPath } from '../../model/sections'
import type { AssessmentSection } from '../../model/types'
import styles from './SectionPage.module.css'

const SCROLL_AFTER_MEASURE_MS = 80

/** Route for /onboarding/assessment/:sectionId. Each section gets fresh local state via its key. */
export function SectionPage() {
  const { sectionId = '' } = useParams()
  const { template, setCurrentSection, submitted } = useAssessment()
  const section = template.sections.find((s) => s.id === sectionId)

  useEffect(() => {
    if (section && !submitted) setCurrentSection(section.id)
  }, [section, setCurrentSection, submitted])

  if (submitted) return <Navigate to={ROUTES.onboarding.assessmentSubmitted} replace />
  if (!section) return <Navigate to={sectionPath(template.sections[0].id)} replace />

  return (
    <AnimatePresence mode="wait">
      <SectionView key={section.id} section={section} />
    </AnimatePresence>
  )
}

/** Renders one questionnaire section from the template (G06-B). */
function SectionView({ section }: { section: AssessmentSection }) {
  const navigate = useNavigate()
  const { template, answers, completeSection } = useAssessment()
  const [attempted, setAttempted] = useState(false)
  const { index, previous, next } = sectionNeighbours(template, section.id)
  const [openGroup, setOpenGroup] = useState<FollowUpGroup | null>(null)
  const groups = useMemo(() => followUpGroups(section), [section])
  const inWindows = useMemo(() => followUpIds(groups), [groups])
  const missing = attempted ? missingRequired(section, answers) : []
  const visibleQuestions = section.questions.filter((q) => isVisible(q, answers) && !inWindows.has(q.id))
  const parentOf = (questionId: string) =>
    groups.find((group) => group.questions.some((question) => question.id === questionId))?.parentId ?? questionId
  const urgentRules = sectionSafetyRules(template, section, answers)

  const goBack = () => navigate(previous ? sectionPath(previous.id) : ROUTES.onboarding.consent)

  const goNext = () => {
    const stillMissing = missingRequired(section, answers)
    if (stillMissing.length) {
      setAttempted(true)
      // Motion restores the scroll position while measuring the error messages'
      // height animation, which would cancel a scroll started now.
      window.setTimeout(() => {
        const first = document.getElementById(questionIds(parentOf(stillMissing[0]!)).card)
        first?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
        first?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, SCROLL_AFTER_MEASURE_MS)
      return
    }
    if (section.questions.length) completeSection(section.id)
    if (next) navigate(sectionPath(next.id))
  }

  return (
    <motion.div
      className={styles.section}
      variants={stagger(0.06)}
      initial="hidden"
      animate="visible"
      exit={{
        opacity: 0,
        y: -8,
        transition: { duration: 0.25, ease: EASE_OUT },
      }}
    >
      <title>{`${section.title} · Your health assessment · HELIXA`}</title>

      <Reveal className={styles.header}>
        <p className={styles.eyebrow}>Section {String(index + 1).padStart(2, '0')}</p>
        <h2 className={styles.title}>{section.title}</h2>
        {section.description && <p className={styles.description}>{section.description}</p>}
      </Reveal>

      {section.sensitive && (
        <Reveal className={styles.privacy}>
          <Lock size={15} strokeWidth={1.8} aria-hidden />
          <p>
            These questions are confidential and seen only by your authorised HELIXA professionals. Every question offers
            “Prefer not to answer”.
          </p>
        </Reveal>
      )}

      <UrgentSafetyNotice rules={urgentRules} />

      {visibleQuestions.length ? (
        <div className={styles.questions}>
          {questionRows(visibleQuestions).map((row) => (
            <div key={row[0]!.id} className={styles.row} data-pair={row.length > 1 || undefined}>
              {row.map((question) => (
                <QuestionRenderer
                  key={question.id}
                  question={question}
                  showError={missing.includes(question.id)}
                  followUps={groups.filter((group) => group.parentId === question.id)}
                  attempted={attempted}
                  onOpenFollowUp={setOpenGroup}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <Card tone="ivory" className={styles.pending}>
          <Hourglass size={20} strokeWidth={1.5} className={styles.pendingIcon} aria-hidden />
          <p>This section is being prepared. You can continue for now.</p>
        </Card>
      )}

      <FollowUpDialog group={openGroup} onClose={() => setOpenGroup(null)} />

      <SectionActions
        onBack={goBack}
        onContinue={goNext}
        missing={missing.length}
        continueLabel={next && next.id !== REVIEW_SECTION_ID ? 'Continue' : 'Review answers'}
      />

      <p className={styles.safety}>This questionnaire does not provide a diagnosis or emergency monitoring.</p>
    </motion.div>
  )
}

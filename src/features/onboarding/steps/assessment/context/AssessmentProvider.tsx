import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { onBeforeExit } from '../../../progress/exitTasks'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { saveAssessment, type AssessmentData, type AssessmentDocument } from '../api/assessmentApi'
import { pruneHiddenAnswers, settleAnswers } from '../model/evaluate'
import { answerableSections } from '../model/sections'
import type { AnswerValue, Answers } from '../model/types'
import { AssessmentContext, type AssessmentState, type SaveState } from './AssessmentContext'

const AUTOSAVE_DELAY_MS = 1500

const sameMembers = (a: ReadonlySet<string>, b: readonly string[]) => a.size === b.length && b.every((id) => a.has(id))

/** Holds the draft for every section and autosaves it to the server (PRD G06). */
export function AssessmentProvider({ initial, children }: { initial: AssessmentData; children: ReactNode }) {
  const { template } = initial
  const { setStepProgress } = useOnboardingProgress()
  const [answers, setAnswers] = useState<Answers>(initial.draft.answers)
  const [completedSections, setCompleted] = useState<ReadonlySet<string>>(
    () => new Set(initial.draft.completedSections),
  )
  const [currentSection, setCurrentSection] = useState<string | null>(initial.draft.currentSection)
  const [save, setSave] = useState<{ state: SaveState; savedAt: Date | null }>({
    state: 'idle',
    savedAt: null,
  })
  const [documents, setDocuments] = useState<readonly AssessmentDocument[]>(initial.draft.documents)
  const [submitted, setSubmitted] = useState(initial.draft.submitted)
  const [submittedAt, setSubmittedAt] = useState(() =>
    initial.draft.submittedAt ? new Date(initial.draft.submittedAt) : null,
  )
  const dirty = useRef(false)
  const visited = useRef(initial.draft.currentSection)

  useEffect(() => {
    if (submitted) return
    setStepProgress('assessment', (completedSections.size / answerableSections(template).length) * 0.95)
  }, [completedSections, setStepProgress, submitted, template])

  const payload = useCallback(
    () => ({
      templateVersion: template.version,
      answers: pruneHiddenAnswers(template.sections, answers),
      completedSections: [...completedSections],
      currentSection,
    }),
    [answers, completedSections, currentSection, template],
  )

  useEffect(() => {
    if (!dirty.current || submitted) return
    const timer = window.setTimeout(() => {
      setSave((prev) => ({ ...prev, state: 'saving' }))
      saveAssessment(payload())
        .then((result) => {
          dirty.current = false
          setSave({ state: 'saved', savedAt: new Date(result.savedAt) })
          // The server is authoritative about which sections are complete.
          if (!sameMembers(completedSections, result.completedSections)) setCompleted(new Set(result.completedSections))
        })
        .catch(() => setSave((prev) => ({ ...prev, state: 'error' })))
    }, AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [completedSections, payload, submitted])

  // "Save & exit" waits for anything not yet autosaved.
  useEffect(
    () =>
      onBeforeExit(async () => {
        if (!dirty.current || submitted) return
        await saveAssessment(payload())
        dirty.current = false
      }),
    [payload, submitted],
  )

  const setAnswer = useCallback((questionId: string, value: AnswerValue) => {
    dirty.current = true
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }, [])

  const completeSection = useCallback((sectionId: string) => {
    dirty.current = true
    setCompleted((prev) => (prev.has(sectionId) ? prev : new Set(prev).add(sectionId)))
  }, [])

  const visitSection = useCallback((sectionId: string) => {
    if (visited.current === sectionId) return
    visited.current = sectionId
    dirty.current = true
    setCurrentSection(sectionId)
  }, [])

  const markSubmitted = useCallback(() => {
    dirty.current = false
    setSubmitted(true)
    setSubmittedAt((prev) => prev ?? new Date())
  }, [])

  // Raw answers keep hidden follow-ups so re-ticking a parent restores them;
  // everything else reads the settled answers.
  const visibleAnswers = useMemo(() => settleAnswers(template.sections, answers), [answers, template])

  const value = useMemo<AssessmentState>(
    () => ({
      template,
      answers: visibleAnswers,
      setAnswer,
      completedSections,
      completeSection,
      currentSection,
      setCurrentSection: visitSection,
      save,
      submitted,
      submittedAt,
      markSubmitted,
      documents,
      setDocuments,
    }),
    [
      template,
      visibleAnswers,
      setAnswer,
      completedSections,
      completeSection,
      currentSection,
      visitSection,
      save,
      submitted,
      submittedAt,
      markSubmitted,
      documents,
    ],
  )

  return <AssessmentContext value={value}>{children}</AssessmentContext>
}

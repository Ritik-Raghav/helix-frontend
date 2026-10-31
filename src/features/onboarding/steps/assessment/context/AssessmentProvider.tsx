import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { saveAssessment, type AssessmentData, type AssessmentDocument } from '../api/assessmentApi'
import { pruneHiddenAnswers } from '../model/evaluate'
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

  useEffect(() => {
    if (!dirty.current || submitted) return
    const timer = window.setTimeout(() => {
      setSave((prev) => ({ ...prev, state: 'saving' }))
      saveAssessment({
        templateVersion: template.version,
        answers: pruneHiddenAnswers(template.sections, answers),
        completedSections: [...completedSections],
        currentSection,
      })
        .then((result) => {
          dirty.current = false
          setSave({ state: 'saved', savedAt: new Date(result.savedAt) })
          // The server is authoritative about which sections are complete.
          if (!sameMembers(completedSections, result.completedSections)) setCompleted(new Set(result.completedSections))
        })
        .catch(() => setSave((prev) => ({ ...prev, state: 'error' })))
    }, AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [answers, completedSections, currentSection, submitted, template])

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

  const value = useMemo<AssessmentState>(
    () => ({
      template,
      answers,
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
      answers,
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

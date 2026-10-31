import { createContext } from 'react'
import type { AssessmentDocument } from '../api/assessmentApi'
import type { AnswerValue, Answers, AssessmentTemplate } from '../model/types'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export interface AssessmentState {
  template: AssessmentTemplate
  answers: Answers
  setAnswer: (questionId: string, value: AnswerValue) => void
  completedSections: ReadonlySet<string>
  completeSection: (sectionId: string) => void
  currentSection: string | null
  setCurrentSection: (sectionId: string) => void
  save: { state: SaveState; savedAt: Date | null }
  /** Once submitted the assessment is read-only and autosave stops. */
  submitted: boolean
  submittedAt: Date | null
  markSubmitted: () => void
  documents: readonly AssessmentDocument[]
  setDocuments: (update: (documents: readonly AssessmentDocument[]) => readonly AssessmentDocument[]) => void
}

export const AssessmentContext = createContext<AssessmentState | null>(null)

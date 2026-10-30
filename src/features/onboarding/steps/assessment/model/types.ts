/**
 * Data-driven questionnaire (architecture §4.4). The backend will serve this
 * shape as a versioned template; the frontend renders it with QuestionRenderer.
 */
export type AnswerValue = string | number | boolean | null
export type Answers = Record<string, AnswerValue>

/** Show a question only when another answer equals one of the given values. */
export interface ShowIf {
  questionId: string
  equals: AnswerValue | readonly AnswerValue[]
}

export interface ChoiceOption {
  value: string
  label: string
}

interface QuestionBase {
  id: string
  label: string
  /** Short guidance under the label. */
  hint?: string
  /** Shown behind "Why we ask this". */
  why?: string
  required: boolean
  showIf?: ShowIf
}

export type Question =
  | (QuestionBase & { type: 'shortText'; placeholder?: string; maxLength?: number; autoComplete?: string })
  | (QuestionBase & { type: 'singleChoice'; options: readonly ChoiceOption[] })
  | (QuestionBase & { type: 'yesNo' })
  | (QuestionBase & { type: 'measurement'; measure: 'height' | 'weight' })
  | { type: 'registrationSummary'; id: string }

export type QuestionType = Question['type']

export interface AssessmentSection {
  id: string
  title: string
  description: string
  /** Sensitive sections show a privacy notice and a "Private" tag (PRD G06-D). */
  sensitive?: boolean
  questions: readonly Question[]
}

export interface AssessmentTemplate {
  version: string
  sections: readonly AssessmentSection[]
}

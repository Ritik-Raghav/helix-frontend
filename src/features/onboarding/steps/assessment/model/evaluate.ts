import type {
  AnswerQuestion,
  AnswerValue,
  Answers,
  AssessmentSection,
  Question,
  RepeatItem,
  ScalarAnswer,
} from './types'

/**
 * Pure questionnaire logic. Architecture §4.4: the same rules must run on the
 * server, so keep this free of React and side effects.
 */
export function isStringList(value: AnswerValue | undefined): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function isAnswerQuestion(question: Question): question is AnswerQuestion {
  return question.type !== 'registrationSummary' && question.type !== 'documentUpload'
}

export function isVisible(question: Question, answers: Answers): boolean {
  if (!isAnswerQuestion(question) || !question.showIf) return true
  const condition = question.showIf
  const value = answers[condition.questionId] ?? null
  if ('includes' in condition) return isStringList(value) && value.includes(condition.includes)
  if ('excludes' in condition) return isStringList(value) && value.length > 0 && !value.includes(condition.excludes)
  const candidates: readonly ScalarAnswer[] = Array.isArray(condition.equals) ? condition.equals : [condition.equals]
  return candidates.some((candidate) => candidate === value)
}

export function hasAnswer(value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  return true
}

const isFilled = (value: string | undefined) => typeof value === 'string' && value.trim().length > 0

/** Answered, and for repeatable groups every entry has its required fields. */
export function isComplete(question: AnswerQuestion, value: AnswerValue | undefined): boolean {
  if (!hasAnswer(value)) return false
  if (question.type !== 'repeatGroup') return true
  const required = question.fields.filter((field) => field.required)
  return (value as RepeatItem[]).every((item) => required.every((field) => isFilled(item[field.id])))
}

/** Visible questions that take an answer (excludes read-only blocks and uploads). */
export function answerableQuestions(section: AssessmentSection, answers: Answers): AnswerQuestion[] {
  return section.questions.filter((q): q is AnswerQuestion => isAnswerQuestion(q) && isVisible(q, answers))
}

/** Ids of visible required questions that are still unanswered. */
export function missingRequired(section: AssessmentSection, answers: Answers): string[] {
  return answerableQuestions(section, answers)
    .filter((q) => q.required && !isComplete(q, answers[q.id]))
    .map((q) => q.id)
}

/** Answers for hidden questions, and blank repeat entries, are not sent to the server. */
export function pruneHiddenAnswers(sections: readonly AssessmentSection[], answers: Answers): Answers {
  const visible = new Map(sections.flatMap((s) => answerableQuestions(s, answers).map((q) => [q.id, q] as const)))
  const entries = Object.entries(answers).flatMap(([id, value]) => {
    const question = visible.get(id)
    if (!question) return []
    if (question.type !== 'repeatGroup' || !Array.isArray(value)) return [[id, value] as const]
    const items = (value as RepeatItem[]).filter((item) => Object.values(item).some(isFilled))
    return items.length ? [[id, items] as const] : []
  })
  return Object.fromEntries(entries)
}

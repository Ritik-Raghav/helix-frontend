import type { AnswerValue, Answers, AssessmentSection, Question } from './types'

/**
 * Pure questionnaire logic. Architecture §4.4: the same rules must run on the
 * server, so keep this free of React and side effects.
 */
export function isVisible(question: Question, answers: Answers): boolean {
  if (question.type === 'registrationSummary' || !question.showIf) return true
  const { questionId, equals } = question.showIf
  const value = answers[questionId] ?? null
  return Array.isArray(equals) ? equals.includes(value) : equals === value
}

export function hasAnswer(value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim().length > 0
  return true
}

/** Visible questions that take an answer (excludes read-only blocks). */
export function answerableQuestions(section: AssessmentSection, answers: Answers) {
  return section.questions.filter(
    (q): q is Exclude<Question, { type: 'registrationSummary' }> => q.type !== 'registrationSummary' && isVisible(q, answers),
  )
}

/** Ids of visible required questions that are still unanswered. */
export function missingRequired(section: AssessmentSection, answers: Answers): string[] {
  return answerableQuestions(section, answers)
    .filter((q) => q.required && !hasAnswer(answers[q.id]))
    .map((q) => q.id)
}

/** Answers for questions that are now hidden must not be submitted. */
export function pruneHiddenAnswers(sections: readonly AssessmentSection[], answers: Answers): Answers {
  const visibleIds = new Set(sections.flatMap((s) => answerableQuestions(s, answers).map((q) => q.id)))
  return Object.fromEntries(Object.entries(answers).filter(([id]) => visibleIds.has(id)))
}

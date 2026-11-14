import { isAnswerQuestion, isComplete, isVisible } from './evaluate'
import type { AnswerQuestion, Answers, AssessmentSection, Question } from './types'

/** Follow-up questions for one ticked option of a multiple-choice question (e.g. "Heart disease"). */
export interface FollowUpGroup {
  parentId: string
  option: string
  optionLabel: string
  /** In template order, including nested follow-ups (e.g. heart disease → type → treatment). */
  questions: Question[]
}

const conditionOf = (question: Question) => ('showIf' in question ? question.showIf : undefined)

/**
 * Questions shown only when an option of a multiple-choice question in the same section is ticked
 * (`showIf.includes`), grouped per option, so they can open in a window instead of inline.
 */
export function followUpGroups(section: AssessmentSection): FollowUpGroup[] {
  const multiChoice = new Map(
    section.questions.filter((q) => q.type === 'multiChoice').map((q) => [q.id, q] as const),
  )
  const groups = new Map<string, FollowUpGroup>()
  const groupOf = new Map<string, FollowUpGroup>()

  for (const question of section.questions) {
    const condition = conditionOf(question)
    if (!condition) continue
    let group = groupOf.get(condition.questionId)
    const parent = multiChoice.get(condition.questionId)
    if (!group && parent && 'includes' in condition && parent.type === 'multiChoice') {
      const key = `${parent.id}:${condition.includes}`
      group = groups.get(key)
      if (!group) {
        const label = parent.options.find((option) => option.value === condition.includes)?.label ?? condition.includes
        group = { parentId: parent.id, option: condition.includes, optionLabel: label, questions: [] }
        groups.set(key, group)
      }
    }
    if (!group) continue
    group.questions.push(question)
    groupOf.set(question.id, group)
  }
  return [...groups.values()]
}

/** Ids of every question that lives in a follow-up window rather than in the page. */
export const followUpIds = (groups: readonly FollowUpGroup[]) =>
  new Set(groups.flatMap((group) => group.questions.map((question) => question.id)))

/** The group's questions that are showing for the current answers. */
export const visibleFollowUps = (group: FollowUpGroup, answers: Answers) =>
  group.questions.filter((question) => isVisible(question, answers))

/** Answer progress for the summary row under the parent question. */
export function followUpProgress(group: FollowUpGroup, answers: Answers) {
  const questions = visibleFollowUps(group, answers).filter((q): q is AnswerQuestion => isAnswerQuestion(q))
  const missing = questions.filter((q) => q.required && !isComplete(q, answers[q.id])).map((q) => q.id)
  const answered = questions.filter((q) => isComplete(q, answers[q.id])).length
  return { total: questions.length, answered, missing }
}

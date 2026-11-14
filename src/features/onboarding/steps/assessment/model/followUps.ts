import { isAnswerQuestion, isComplete, isVisible } from './evaluate'
import type { AnswerQuestion, Answers, AssessmentSection, Question, ScalarAnswer, ShowIf } from './types'

/**
 * Follow-up questions that appear because of one answer to another question in the same section,
 * answered in a window instead of inline:
 * - `option`: a ticked option of a multiple-choice question (e.g. "Heart disease"),
 * - `answer`: a particular answer (e.g. "Yes", or "Sometimes or Often"),
 * - `any`: any answer except an exclusive one (e.g. anything but "None of these").
 */
export interface FollowUpGroup {
  key: string
  parentId: string
  kind: 'option' | 'answer' | 'any'
  /** The option value, for `option` groups. */
  option?: string
  /** Short text for the row under the parent question, e.g. "Heart disease", "Yes". */
  rowLabel: string
  /** Window title: the option for `option` groups, otherwise the parent question. */
  title: string
  /** Questions conditioned directly on the parent; the group shows when one of them does. */
  roots: Question[]
  /** In template order, including nested follow-ups (e.g. heart disease → type → treatment). */
  questions: Question[]
}

const conditionOf = (question: Question): ShowIf | undefined => ('showIf' in question ? question.showIf : undefined)

const ANSWERABLE_PARENTS = new Set<Question['type']>(['multiChoice', 'singleChoice', 'yesNo'])

const labelOf = (question: Question) => ('label' in question ? question.label : '')

function optionLabel(parent: Question, value: ScalarAnswer) {
  if (parent.type === 'yesNo') return value === true ? 'Yes' : value === false ? 'No' : String(value)
  if (parent.type === 'singleChoice' || parent.type === 'multiChoice') {
    return parent.options.find((option) => option.value === value)?.label ?? String(value)
  }
  return String(value)
}

function describe(parent: Question, condition: ShowIf): Pick<FollowUpGroup, 'key' | 'kind' | 'option' | 'rowLabel' | 'title'> {
  if ('includes' in condition) {
    const label = optionLabel(parent, condition.includes)
    return { key: `${parent.id}:has:${condition.includes}`, kind: 'option', option: condition.includes, rowLabel: label, title: label }
  }
  if ('excludes' in condition) {
    return { key: `${parent.id}:not:${condition.excludes}`, kind: 'any', rowLabel: 'More about your answer', title: labelOf(parent) }
  }
  const values: readonly ScalarAnswer[] = Array.isArray(condition.equals) ? condition.equals : [condition.equals]
  return {
    key: `${parent.id}:is:${values.map(String).join('|')}`,
    kind: 'answer',
    rowLabel: values.map((value) => optionLabel(parent, value)).join(' or '),
    title: labelOf(parent),
  }
}

/** Every follow-up group in a section. Conditions on another section's answers stay in the page. */
export function followUpGroups(section: AssessmentSection): FollowUpGroup[] {
  const inSection = new Map(section.questions.map((q) => [q.id, q] as const))
  const groups = new Map<string, FollowUpGroup>()
  const groupOf = new Map<string, FollowUpGroup>()

  for (const question of section.questions) {
    const condition = conditionOf(question)
    if (!condition) continue
    let group = groupOf.get(condition.questionId)
    if (group) {
      group.questions.push(question)
    } else {
      const parent = inSection.get(condition.questionId)
      if (!parent || !ANSWERABLE_PARENTS.has(parent.type)) continue
      const details = describe(parent, condition)
      group = groups.get(details.key)
      if (!group) {
        group = { ...details, parentId: parent.id, roots: [], questions: [] }
        groups.set(details.key, group)
      }
      group.roots.push(question)
      group.questions.push(question)
    }
    groupOf.set(question.id, group)
  }
  return [...groups.values()]
}

/** Ids of every question that lives in a follow-up window rather than in the page. */
export const followUpIds = (groups: readonly FollowUpGroup[]) =>
  new Set(groups.flatMap((group) => group.questions.map((question) => question.id)))

/** The group applies to the current answers (one of its first-level questions is showing). */
export const isGroupShown = (group: FollowUpGroup, answers: Answers) =>
  group.roots.some((question) => isVisible(question, answers))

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

/**
 * The group to open after the parent's answer changes: one that just started to apply, preferring
 * a specific option or answer over the general "anything else" group.
 */
export function groupToOpen(groups: readonly FollowUpGroup[], before: Answers, after: Answers) {
  const appeared = groups.filter((group) => !isGroupShown(group, before) && isGroupShown(group, after))
  return appeared.find((group) => group.kind !== 'any') ?? appeared[0]
}

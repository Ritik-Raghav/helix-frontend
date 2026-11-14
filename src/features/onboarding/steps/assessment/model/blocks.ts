import { isAnswerQuestion, isComplete, isStringList } from './evaluate'
import { followUpProgress, isGroupShown, type FollowUpGroup } from './followUps'
import type { AnswerQuestion, AnswerValue, Answers, Question } from './types'

export interface QuestionBlock {
  key: string
  heading: Extract<Question, { type: 'heading' }> | null
  questions: Question[]
}

/** Splits a section's visible questions into blocks at each heading, keeping order. */
export function questionBlocks(questions: readonly Question[]): QuestionBlock[] {
  const blocks: QuestionBlock[] = []
  for (const question of questions) {
    if (question.type === 'heading') blocks.push({ key: question.id, heading: question, questions: [] })
    else if (blocks.length) blocks.at(-1)!.questions.push(question)
    else blocks.push({ key: question.id, heading: null, questions: [question] })
  }
  return blocks.filter((block) => block.questions.length > 0)
}

/** Progress of one block, including the required follow-ups of its questions. */
export function blockStatus(block: QuestionBlock, answers: Answers, groups: readonly FollowUpGroup[]) {
  const questions = block.questions.filter((q): q is AnswerQuestion => isAnswerQuestion(q))
  const answered = questions.filter((q) => isComplete(q, answers[q.id])).length
  const ids = new Set(questions.map((q) => q.id))
  const missing = [
    ...questions.filter((q) => q.required && !isComplete(q, answers[q.id])).map((q) => q.id),
    ...groups
      .filter((group) => ids.has(group.parentId) && isGroupShown(group, answers))
      .flatMap((group) => followUpProgress(group, answers).missing),
  ]
  return { answered, total: questions.length, missing, complete: missing.length === 0 && answered > 0 }
}

function answerText(question: AnswerQuestion, value: AnswerValue | undefined): string | null {
  if (value === undefined || value === null || value === '') return null
  if (question.type === 'yesNo') return value === true ? 'Yes' : value === false ? 'No' : null
  if ((question.type === 'singleChoice' || question.type === 'multiChoice') && (typeof value === 'string' || isStringList(value))) {
    const chosen = typeof value === 'string' ? [value] : value
    return chosen.map((v) => question.options.find((option) => option.value === v)?.label ?? v).join(', ')
  }
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return `${value.length} added`
  return null
}

/** One line under a folded block, e.g. "Heart disease, Diabetes · Operations: Yes". */
export function blockSummary(block: QuestionBlock, answers: Answers): string {
  const parts = block.questions
    .filter((q): q is AnswerQuestion => isAnswerQuestion(q))
    .map((q) => {
      const text = answerText(q, answers[q.id])
      if (!text) return null
      return q.type === 'yesNo' || (q.type === 'singleChoice' && text.length < 12) ? `${shortLabel(q.label)}: ${text}` : text
    })
    .filter(Boolean)
  return parts.join(' · ')
}

/** "Have you had any operations or surgical procedures?" → "Operations or surgical procedures". */
function shortLabel(label: string) {
  const trimmed = label
    .replace(/\?$/, '')
    .replace(/^(have|has|do|does|are|is|did)\s+(you|any)\s+(had|have|got|stayed|been|ever)?\s*/i, '')
    .replace(/^any\s+/i, '')
  const short = trimmed.split(/,| other than | in the /)[0]!.trim()
  return short.charAt(0).toUpperCase() + short.slice(1)
}

import type { Question } from './types'

const MAX_COMPACT_OPTIONS = 6
const MAX_COMPACT_OPTION_TEXT = 100

const shortOptions = (options: readonly { label: string }[]) =>
  options.length <= MAX_COMPACT_OPTIONS &&
  options.reduce((length, option) => length + option.label.length, 0) <= MAX_COMPACT_OPTION_TEXT

/** Questions small enough to sit two to a row on wide screens (yes/no, numbers, short text, scales, up to six short options). */
export function isCompact(question: Question): boolean {
  switch (question.type) {
    case 'yesNo':
    case 'number':
    case 'measurement':
    case 'shortText':
      return true
    case 'singleChoice':
      return shortOptions(question.options)
    case 'multiChoice':
      return shortOptions(question.options)
    default:
      return false
  }
}

/**
 * Groups questions into rows, keeping template order: two compact questions in a row share it,
 * everything else (and a compact question without a compact neighbour) gets a row of its own.
 */
export function questionRows(questions: readonly Question[]): Question[][] {
  const rows: Question[][] = []
  for (const question of questions) {
    const last = rows.at(-1)
    if (last && last.length === 1 && isCompact(last[0]!) && isCompact(question)) last.push(question)
    else rows.push([question])
  }
  return rows
}

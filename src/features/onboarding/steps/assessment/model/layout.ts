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

/** Sections shown in the compact layout: one card per block, short questions on one line, searchable long lists. */
export const COMPACT_SECTIONS = new Set<string>([])

/** Compact sections whose blocks fold up, one open at a time. */
export const COLLAPSIBLE_SECTIONS = new Set(['medical-history'])

const LONG_LIST = 8

/** Compact layout: question and answer can share one line (yes/no, up to three short choices). */
export function isRowQuestion(question: Question): boolean {
  if (question.type === 'yesNo') return true
  if (question.type === 'singleChoice' && question.layout !== 'scale') {
    return question.options.length <= 3 && question.options.reduce((n, option) => n + option.label.length, 0) <= 30
  }
  return false
}

/** Compact layout: long multiple-choice lists get a search box and "Show all". */
export const isLongList = (question: Question) =>
  question.type === 'multiChoice' && question.options.filter((option) => !option.exclusive).length > LONG_LIST

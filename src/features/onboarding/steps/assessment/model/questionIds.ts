/** DOM ids for a question's parts, shared by the card and its control. */
export function questionIds(questionId: string) {
  return {
    card: `q-${questionId}`,
    label: `q-${questionId}-label`,
    hint: `q-${questionId}-hint`,
    error: `q-${questionId}-error`,
    why: `q-${questionId}-why`,
  }
}

import { ROUTES } from '@/config/routes'
import type { AssessmentTemplate } from './types'

export const sectionPath = (sectionId: string) => `${ROUTES.onboarding.assessment}/${sectionId}`

/** Sections that take answers (everything except the final review). */
export function answerableSections(template: AssessmentTemplate) {
  return template.sections.filter((s) => s.id !== 'review')
}

export function sectionNeighbours(template: AssessmentTemplate, sectionId: string) {
  const index = template.sections.findIndex((s) => s.id === sectionId)
  return {
    index,
    previous: template.sections[index - 1],
    next: template.sections[index + 1],
  }
}

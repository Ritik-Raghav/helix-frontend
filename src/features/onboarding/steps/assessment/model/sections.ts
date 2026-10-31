import { ROUTES } from '@/config/routes'
import type { AssessmentTemplate } from './types'

/** The last template section is the review page, which takes no answers. */
export const REVIEW_SECTION_ID = 'review'

export const sectionPath = (sectionId: string) =>
  sectionId === REVIEW_SECTION_ID ? ROUTES.onboarding.assessmentReview : `${ROUTES.onboarding.assessment}/${sectionId}`

/** Sections that take answers (everything except the final review). */
export function answerableSections(template: AssessmentTemplate) {
  return template.sections.filter((s) => s.id !== REVIEW_SECTION_ID)
}

export function sectionNeighbours(template: AssessmentTemplate, sectionId: string) {
  const index = template.sections.findIndex((s) => s.id === sectionId)
  return {
    index,
    previous: template.sections[index - 1],
    next: template.sections[index + 1],
  }
}

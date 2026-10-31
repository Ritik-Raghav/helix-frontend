import { Navigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useAssessment } from '../../hooks/useAssessment'
import { sectionPath } from '../../model/sections'

/** /onboarding/assessment resumes where the guest left off, or shows the confirmation once submitted. */
export function AssessmentIndex() {
  const { template, currentSection, submitted } = useAssessment()
  if (submitted) return <Navigate to={ROUTES.onboarding.assessmentSubmitted} replace />
  const resume = template.sections.find((s) => s.id === currentSection) ?? template.sections[0]
  return <Navigate to={sectionPath(resume.id)} replace />
}

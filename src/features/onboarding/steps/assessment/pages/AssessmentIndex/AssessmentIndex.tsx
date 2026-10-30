import { Navigate } from 'react-router-dom'
import { useAssessment } from '../../hooks/useAssessment'
import { sectionPath } from '../../model/sections'

/** /onboarding/assessment resumes where the guest left off. */
export function AssessmentIndex() {
  const { template, currentSection } = useAssessment()
  const resume = template.sections.find((s) => s.id === currentSection) ?? template.sections[0]
  return <Navigate to={sectionPath(resume.id)} replace />
}

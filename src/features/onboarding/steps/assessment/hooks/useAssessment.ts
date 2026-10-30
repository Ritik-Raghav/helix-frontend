import { use } from 'react'
import { AssessmentContext } from '../context/AssessmentContext'

export function useAssessment() {
  const context = use(AssessmentContext)
  if (!context) throw new Error('useAssessment must be used inside <AssessmentProvider>')
  return context
}

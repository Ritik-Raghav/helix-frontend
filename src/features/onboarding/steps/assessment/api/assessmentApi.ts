import { apiClient } from '@/lib/api/client'
import type { Answers, AssessmentTemplate } from '../model/types'

export interface AssessmentDraft {
  answers: Answers
  completedSections: string[]
  currentSection: string | null
  submitted: boolean
}

/** GET /api/onboarding/assessment: the questionnaire template plus the guest's saved draft. */
export interface AssessmentData {
  template: AssessmentTemplate
  draft: AssessmentDraft
}

export async function getAssessment(): Promise<AssessmentData> {
  const { data } = await apiClient.get<AssessmentData>('/onboarding/assessment')
  return data
}

export interface SaveDraftRequest {
  templateVersion: string
  answers: Answers
  completedSections: string[]
  currentSection: string | null
}

/** PATCH /api/onboarding/assessment: autosave. The server returns the sections it accepts as complete. */
export async function saveAssessment(body: SaveDraftRequest): Promise<{ savedAt: string; completedSections: string[] }> {
  const { data } = await apiClient.patch<{ savedAt: string; completedSections: string[] }>('/onboarding/assessment', body)
  return data
}

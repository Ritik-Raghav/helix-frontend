import { apiClient } from '@/lib/api/client'
import type { ProgressResponse } from '../../../api/onboardingApi'
import type { Answers, AssessmentTemplate } from '../model/types'

export interface AssessmentDocument {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  uploadedAt: string
}

export interface AssessmentDraft {
  answers: Answers
  completedSections: string[]
  currentSection: string | null
  submitted: boolean
  submittedAt: string | null
  documents: AssessmentDocument[]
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
export async function saveAssessment(
  body: SaveDraftRequest,
): Promise<{ savedAt: string; completedSections: string[] }> {
  const { data } = await apiClient.patch<{
    savedAt: string
    completedSections: string[]
  }>('/onboarding/assessment', body)
  return data
}

export interface SubmitAssessmentRequest {
  templateVersion: string
  answers: Answers
  confirmed: true
}

/** POST /api/onboarding/assessment/submit: locks the assessment and completes the onboarding step. */
export async function submitAssessment(body: SubmitAssessmentRequest): Promise<ProgressResponse> {
  const { data } = await apiClient.post<ProgressResponse>('/onboarding/assessment/submit', body)
  return data
}

/** POST /api/onboarding/assessment/documents (multipart). Reports upload progress from 0 to 1. */
export async function uploadDocument(file: File, onProgress: (fraction: number) => void): Promise<AssessmentDocument> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await apiClient.post<{ document: AssessmentDocument }>('/onboarding/assessment/documents', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120_000,
    onUploadProgress: (event) => event.total && onProgress(event.loaded / event.total),
  })
  return data.document
}

/** DELETE /api/onboarding/assessment/documents/:id */
export async function deleteDocument(id: string): Promise<void> {
  await apiClient.delete(`/onboarding/assessment/documents/${id}`)
}

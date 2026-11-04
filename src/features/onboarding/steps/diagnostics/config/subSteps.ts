import { ROUTES } from '@/config/routes'

/** Diagnostics sub-steps, shown in the secondary pill rail (never in the main stepper). */
export const DIAGNOSTIC_STEPS = [
  { id: 'blood-test', label: 'Blood test', path: ROUTES.onboarding.diagnosticsBloodTest },
  { id: 'scan', label: 'Scan', path: ROUTES.onboarding.diagnosticsScan },
  { id: 'ring', label: 'Ring', path: ROUTES.onboarding.diagnosticsRing },
  { id: 'summary', label: 'Summary', path: ROUTES.onboarding.diagnosticsSummary },
] as const

export type DiagnosticStepId = (typeof DIAGNOSTIC_STEPS)[number]['id']

export function getDiagnosticStep(id: DiagnosticStepId) {
  return DIAGNOSTIC_STEPS.find((step) => step.id === id) ?? DIAGNOSTIC_STEPS[0]
}

export function getNextDiagnosticStep(id: DiagnosticStepId) {
  return DIAGNOSTIC_STEPS[DIAGNOSTIC_STEPS.findIndex((step) => step.id === id) + 1]
}

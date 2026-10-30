export type StepStatus = 'complete' | 'current' | 'upcoming'

export interface StepperStep {
  id: string
  label: string
  status: StepStatus
  /** Completed steps link back here so guests can review earlier answers. */
  href?: string
}

export interface StepperProps {
  steps: readonly StepperStep[]
  /** Progress within the current step, 0–1. Fills the connector after it in gold. */
  currentProgress?: number
  ariaLabel?: string
}

/** How much of the connector after step `index` is filled (0–1). */
export function connectorFill(steps: readonly StepperStep[], index: number, currentProgress = 0): number {
  const status = steps[index]?.status
  if (status === 'complete') return 1
  if (status === 'current') return Math.min(1, Math.max(0, currentProgress))
  return 0
}

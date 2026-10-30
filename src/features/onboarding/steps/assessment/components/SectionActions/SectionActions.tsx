import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import styles from './SectionActions.module.css'

interface SectionActionsProps {
  onBack: () => void
  onContinue: () => void
  /** Number of required answers still missing in this section, shown after a failed continue. */
  missing: number
  continueLabel?: string
}

/** Back / Continue kept within reach at the bottom of the screen (PRD G06-B). */
export function SectionActions({ onBack, onContinue, missing, continueLabel = 'Continue' }: SectionActionsProps) {
  return (
    <div className={styles.bar}>
      <Button variant="ghost" size="sm" onClick={onBack} iconStart={<ArrowLeft size={15} aria-hidden />}>
        Back
      </Button>
      {missing > 0 && (
        <p className={styles.missing} role="status">
          {missing === 1 ? '1 required answer missing' : `${missing} required answers missing`}
        </p>
      )}
      <Button onClick={onContinue} iconEnd={<ArrowRight size={16} aria-hidden />}>
        {continueLabel}
      </Button>
    </div>
  )
}

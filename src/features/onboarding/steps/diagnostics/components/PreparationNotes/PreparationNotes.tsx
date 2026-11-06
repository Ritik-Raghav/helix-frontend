import { ClipboardList } from 'lucide-react'
import { DisclosureCard } from '@/components/ui/DisclosureCard/DisclosureCard'
import styles from './PreparationNotes.module.css'

interface PreparationNotesProps {
  /** Pre-test counselling from the laboratory. */
  notes: string[]
  /** When to seek advice rather than wait for results. */
  medicalGuidance: string | null
}

/** "Before your test" disclosure, worded by the laboratory. */
export function PreparationNotes({ notes, medicalGuidance }: PreparationNotesProps) {
  if (!notes.length && !medicalGuidance) return null

  return (
    <DisclosureCard
      icon={ClipboardList}
      title="Before your test"
      hint="Preparation advice from the laboratory, including fasting"
    >
      {notes.length > 0 && (
        <ul className={styles.notes}>
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {medicalGuidance && (
        <div className={styles.guidance}>
          <p className={styles.guidanceTitle}>Don't wait for your results if</p>
          <p>{medicalGuidance}</p>
        </div>
      )}
    </DisclosureCard>
  )
}

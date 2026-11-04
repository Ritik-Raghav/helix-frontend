import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, ClipboardList } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { fadeUp } from '@/lib/motion'
import styles from './PreparationNotes.module.css'

interface PreparationNotesProps {
  /** Pre-test counselling from the laboratory. */
  notes: string[]
  /** When to seek advice rather than wait for results. */
  medicalGuidance: string | null
}

/** "Before your test" disclosure, worded by the laboratory. */
export function PreparationNotes({ notes, medicalGuidance }: PreparationNotesProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  if (!notes.length && !medicalGuidance) return null

  return (
    <motion.section className={styles.card} variants={fadeUp}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.icon} aria-hidden>
          <ClipboardList size={17} strokeWidth={1.6} />
        </span>
        <span className={styles.heading}>
          <span className={styles.title}>Before your test</span>
          <span className={styles.hint}>Preparation advice from the laboratory, including fasting</span>
        </span>
        <ChevronDown className={styles.chevron} data-open={open || undefined} size={18} aria-hidden />
      </button>

      <Collapse show={open}>
        <div id={panelId} className={styles.content}>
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
        </div>
      </Collapse>
    </motion.section>
  )
}

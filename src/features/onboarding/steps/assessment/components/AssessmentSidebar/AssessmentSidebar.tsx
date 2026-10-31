import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, Lock } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import { useAssessment } from '../../hooks/useAssessment'
import { answerableSections, sectionPath } from '../../model/sections'
import { AutosaveStatus } from '../AutosaveStatus/AutosaveStatus'
import { ProgressRing } from '../ProgressRing/ProgressRing'
import styles from './AssessmentSidebar.module.css'

/** Progress, autosave state and the ten sections. On phones the list folds away. */
export function AssessmentSidebar() {
  const { template, completedSections, currentSection } = useAssessment()
  const [open, setOpen] = useState(false)
  const sections = template.sections
  const currentIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === currentSection),
  )
  const progress = completedSections.size / answerableSections(template).length

  return (
    <aside className={styles.sidebar} aria-label="Assessment sections">
      <Card className={styles.card}>
        <div className={styles.summary}>
          <ProgressRing value={progress} />
          <div className={styles.summaryText}>
            <p className={styles.position}>
              Section {currentIndex + 1} of {sections.length}
            </p>
            <p className={styles.sectionName}>{sections[currentIndex]?.title}</p>
            <AutosaveStatus />
          </div>
        </div>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="assessment-section-list"
          onClick={() => setOpen((v) => !v)}
        >
          All sections
          <ChevronDown size={15} className={styles.toggleIcon} aria-hidden />
        </button>

        <ol id="assessment-section-list" className={styles.list} data-open={open || undefined}>
          {sections.map((section, index) => {
            const status =
              section.id === currentSection ? 'current' : completedSections.has(section.id) ? 'complete' : 'upcoming'
            return (
              <li key={section.id}>
                <Link
                  to={sectionPath(section.id)}
                  className={styles.item}
                  data-status={status}
                  aria-current={status === 'current' ? 'step' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className={styles.marker} aria-hidden>
                    {status === 'complete' ? <Check size={12} strokeWidth={3} /> : index + 1}
                  </span>
                  <span className={styles.itemTitle}>{section.title}</span>
                  {section.sensitive && (
                    <span className={styles.private}>
                      <Lock size={10} strokeWidth={2.4} aria-hidden /> Private
                    </span>
                  )}
                  {status === 'complete' && <span className="sr-only">(completed)</span>}
                </Link>
              </li>
            )
          })}
        </ol>
      </Card>
    </aside>
  )
}

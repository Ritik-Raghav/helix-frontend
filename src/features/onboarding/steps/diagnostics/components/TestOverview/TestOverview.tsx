import { motion } from 'motion/react'
import { Check, FlaskConical } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { stagger } from '@/lib/motion'
import type { BloodTestPanel } from '../../model/types'
import styles from './TestOverview.module.css'

interface TestOverviewProps {
  test: BloodTestPanel
  /** "package" (Voyage) or "membership" (Non-Voyage), per BR-01. */
  inclusion: 'package' | 'membership'
}

/** The included test: name, plain description and the biomarkers it measures. */
export function TestOverview({ test, inclusion }: TestOverviewProps) {
  return (
    <Card accent className={styles.card} aria-labelledby="blood-test-title">
      <motion.div className={styles.body} variants={stagger(0.06, 0.1)}>
        <Reveal className={styles.header}>
          <div className={styles.heading}>
            <p className={styles.eyebrow}>
              <FlaskConical size={14} strokeWidth={1.8} aria-hidden />
              Laboratory blood test
            </p>
            <h2 id="blood-test-title" className={styles.title}>
              {test.name}
            </h2>
          </div>
          <Chip tone="gold" dot className={styles.included}>
            Included in your {inclusion}
          </Chip>
        </Reveal>

        {test.summary && (
          <Reveal>
            <p className={styles.summary}>{test.summary}</p>
          </Reveal>
        )}

        <Reveal className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>What we measure</h3>
            <span className={styles.count}>{test.biomarkerCount} biomarkers</span>
          </div>
          <ul className={styles.groups}>
            {test.biomarkerGroups.map((group) => (
              <li key={group.id} className={styles.group}>
                <span className={styles.tick} aria-hidden>
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <div>
                  <p className={styles.groupLabel}>{group.label}</p>
                  <p className={styles.groupItems}>{group.biomarkers.map((b) => b.name).join(', ')}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </motion.div>
    </Card>
  )
}

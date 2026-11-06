import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import { stagger, fadeUp } from '@/lib/motion'
import type { DashboardData } from '../../model/types'
import styles from './BlueprintCard.module.css'

interface Stage {
  label: string
  text: string
  done: boolean
}

function stagesFor({ diagnostics, review }: DashboardData): Stage[] {
  const ordered = diagnostics.bloodTest?.status !== 'draft' && diagnostics.ring?.status !== 'draft'
  return [
    { label: 'Diagnostics ordered', text: 'Blood test and ring', done: Boolean(ordered) },
    { label: 'Results received', text: 'Laboratory and scan reports', done: review.status !== 'awaiting_results' },
    { label: 'Clinical review', text: 'Both programmes', done: review.status === 'reviewed' },
    { label: 'Onboard assessments', text: 'During your voyage', done: false },
    { label: 'Blueprint ready', text: 'Your health roadmap', done: false },
  ]
}

/** G13 card 8: how the Personal Health Blueprint™ is coming together (approved content only, BR-04). */
export function BlueprintCard({ data }: { data: DashboardData }) {
  const stages = stagesFor(data)
  const current = stages.findIndex((stage) => !stage.done)

  return (
    <Card accent className={styles.card} aria-labelledby="blueprint-title">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Pre-voyage + onboard = one Blueprint</p>
          <h3 id="blueprint-title" className={styles.title}>
            Personal Health Blueprint™
          </h3>
        </div>
        <p className={styles.stage}>{current === -1 ? 'Ready' : 'Gathering information'}</p>
      </div>

      <motion.ol className={styles.stages} variants={stagger(0.06, 0.2)}>
        {stages.map((stage, index) => (
          <motion.li
            key={stage.label}
            className={styles.item}
            data-state={stage.done ? 'done' : index === current ? 'current' : 'upcoming'}
            variants={fadeUp}
          >
            <span className={styles.marker} aria-hidden>
              {stage.done ? <Check size={13} strokeWidth={2.6} /> : index + 1}
            </span>
            <span className={styles.itemLabel}>{stage.label}</span>
            <span className={styles.itemText}>{stage.text}</span>
            <span className="sr-only">{stage.done ? 'Complete' : index === current ? 'In progress' : 'Upcoming'}</span>
          </motion.li>
        ))}
      </motion.ol>
    </Card>
  )
}

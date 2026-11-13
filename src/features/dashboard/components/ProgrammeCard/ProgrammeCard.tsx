import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flower2, Stethoscope } from 'lucide-react'
import { programmePath } from '@/config/routes'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp } from '@/lib/motion'
import { PROGRAMME_STATUS } from '../../model/statusCopy'
import type { ProgrammeType } from '../../model/types'
import styles from './ProgrammeCard.module.css'

const PROGRAMMES = {
  'cellular-advantage': {
    name: 'Cellular Advantage™',
    lead: 'Medical Doctor',
    icon: Stethoscope,
    tone: 'sage',
    focus: ['Energy', 'Metabolic health', 'Sleep', 'Performance', 'Healthy ageing'],
  },
  'sacred-vitality': {
    name: 'Sacred Vitality™',
    lead: 'Ayurvedic Practitioner',
    icon: Flower2,
    tone: 'rose',
    focus: ['Hormonal health', 'Sexual vitality', 'Reproductive health', 'Confidence', 'Wellbeing'],
  },
} as const

/** One of the two programmes every guest has (BR-02), in its own programme colour. */
export function ProgrammeCard({ type, status }: { type: ProgrammeType; status: string }) {
  const programme = PROGRAMMES[type]
  const state = PROGRAMME_STATUS[status] ?? PROGRAMME_STATUS.awaiting_review
  const Icon = programme.icon

  return (
    <motion.article className={styles.card} data-tone={programme.tone} variants={fadeUp}>
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden>
          <Icon size={20} strokeWidth={1.5} />
        </span>
        <Chip tone={state.tone} dot>
          {state.label}
        </Chip>
      </div>
      <h3 className={styles.name}>{programme.name}</h3>
      <p className={styles.lead}>{programme.lead}</p>
      <ul className={styles.focus} aria-label={`${programme.name} focus areas`}>
        {programme.focus.map((area) => (
          <li key={area}>{area}</li>
        ))}
      </ul>
      <p className={styles.note}>
        {status === 'awaiting_review'
          ? 'Your plan appears here once your HELIXA professional has reviewed your results.'
          : 'Your approved plan, findings and recommendations are ready.'}
      </p>
      <Link to={programmePath(type)} className={styles.open}>
        Open programme <ArrowRight size={14} aria-hidden />
      </Link>
    </motion.article>
  )
}

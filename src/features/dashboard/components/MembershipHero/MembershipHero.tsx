import { motion } from 'motion/react'
import { House, Video, Waves } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { drawLine, fadeUp, stagger } from '@/lib/motion'
import styles from './MembershipHero.module.css'

const INCLUDED = [
  { icon: Waves, label: 'Diagnostics and monitoring' },
  { icon: Video, label: 'Video consultations' },
  { icon: House, label: 'Continuing care from home' },
]

/** G14 card 1: the membership. Billing isn't connected yet, so no renewal date is shown. */
export function MembershipHero() {
  return (
    <motion.section className={styles.hero} variants={fadeUp} aria-labelledby="membership-title">
      <motion.span className={styles.accent} variants={drawLine} aria-hidden />
      <motion.div className={styles.content} variants={stagger(0.08, 0.2)}>
        <motion.div variants={fadeUp}>
          <Chip tone="gold" dot>
            Monthly membership
          </Chip>
        </motion.div>
        <motion.h2 id="membership-title" className={styles.title} variants={fadeUp}>
          Care that continues at home
        </motion.h2>
        <motion.p className={styles.text} variants={fadeUp}>
          Your membership brings your diagnostics, both programmes and your HELIXA professionals together in one place.
          Billing details will appear here once your membership is set up.
        </motion.p>
        <motion.ul className={styles.included} variants={fadeUp}>
          {INCLUDED.map(({ icon: Icon, label }) => (
            <li key={label}>
              <span className={styles.includedIcon} aria-hidden>
                <Icon size={15} strokeWidth={1.7} />
              </span>
              {label}
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </motion.section>
  )
}

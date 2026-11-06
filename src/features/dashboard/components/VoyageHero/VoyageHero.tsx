import { motion } from 'motion/react'
import { Anchor, CalendarClock } from 'lucide-react'
import heroImage from '@/assets/images/voyage-ship.webp'
import { Chip } from '@/components/ui/Chip/Chip'
import { drawLine, fadeUp, stagger } from '@/lib/motion'
import styles from './VoyageHero.module.css'

/** G13 card 1: the voyage. Sailing data isn't connected yet (PRD Q-18), so it shows a calm pre-confirmation state. */
export function VoyageHero() {
  return (
    <motion.section className={styles.hero} variants={fadeUp} aria-labelledby="voyage-title">
      <div className={styles.media} aria-hidden>
        <img src={heroImage} alt="" className={styles.image} decoding="async" />
        <div className={styles.scrim} />
      </div>
      <motion.span className={styles.accent} variants={drawLine} aria-hidden />

      <motion.div className={styles.content} variants={stagger(0.08, 0.2)}>
        <motion.div variants={fadeUp}>
          <Chip tone="gold" dot pulse>
            The Longevity Voyage
          </Chip>
        </motion.div>
        <motion.h2 id="voyage-title" className={styles.title} variants={fadeUp}>
          Your sailing details are on their way
        </motion.h2>
        <motion.p className={styles.text} variants={fadeUp}>
          Your departure date, ship and itinerary will appear here once your voyage is confirmed. Your countdown begins
          then.
        </motion.p>
        <motion.ul className={styles.facts} variants={fadeUp}>
          <li>
            <Anchor size={15} strokeWidth={1.7} aria-hidden />
            Pre-voyage diagnostics under way
          </li>
          <li>
            <CalendarClock size={15} strokeWidth={1.7} aria-hidden />
            Departure to be confirmed
          </li>
        </motion.ul>
      </motion.div>
    </motion.section>
  )
}

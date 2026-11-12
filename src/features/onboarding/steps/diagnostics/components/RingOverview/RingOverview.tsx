import { motion } from 'motion/react'
import { ShieldAlert, Watch } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { stagger } from '@/lib/motion'
import { RING_MONITORS, RING_NAME } from '../../model/ringContent'
import styles from './RingOverview.module.css'

/** The included ring: what it monitors and what it is not for (BR-11). */
export function RingOverview({ inclusion }: { inclusion: 'package' | 'membership' }) {
  return (
    <Card accent className={styles.card} aria-labelledby="ring-title">
      <motion.div className={styles.body} variants={stagger(0.06, 0.1)}>
        <Reveal className={styles.header}>
          <div className={styles.heading}>
            <p className={styles.eyebrow}>
              <Watch size={14} strokeWidth={1.8} aria-hidden />
              Health monitoring
            </p>
            <h2 id="ring-title" className={styles.title}>
              {RING_NAME}
            </h2>
          </div>
          <Chip tone="gold" dot className={styles.included}>
            Included in your {inclusion}
          </Chip>
        </Reveal>

        <Reveal>
          <p className={styles.summary}>
            Worn day and night, the ring quietly follows how you sleep, move and recover. Your HELIXA professionals see
            these trends alongside your results, so your plan keeps pace with you between consultations.
          </p>
        </Reveal>

        <Reveal className={styles.panel}>
          <h3 className={styles.panelTitle}>What it monitors</h3>
          <ul className={styles.monitors}>
            {RING_MONITORS.map(({ icon: Icon, label, text }) => (
              <li key={label} className={styles.monitor}>
                <span className={styles.monitorIcon} aria-hidden>
                  <Icon size={16} strokeWidth={1.6} />
                </span>
                <div>
                  <p className={styles.monitorLabel}>{label}</p>
                  <p className={styles.monitorText}>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className={styles.disclaimer} role="note">
          <ShieldAlert size={16} strokeWidth={1.7} className={styles.disclaimerIcon} aria-hidden />
          <p>
            The ring is not an emergency-monitoring device. It does not diagnose conditions or change your treatment on
            its own. In an emergency, call your local emergency number.
          </p>
        </Reveal>
      </motion.div>
    </Card>
  )
}

import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { Hourglass } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import { stagger } from '@/lib/motion'
import { navItemFor } from '../config/navigation'
import styles from './SectionPlaceholder.module.css'

/** Stand-in for app sections not built yet, so navigation never lands on a 404. */
export function SectionPlaceholder() {
  const { pathname } = useLocation()
  const label = navItemFor(pathname)?.label ?? 'HELIXA'

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${label} · HELIXA`}</title>
      <Reveal>
        <h1 className={styles.title}>{label}</h1>
      </Reveal>
      <Card tone="ivory" className={styles.card}>
        <Hourglass size={20} strokeWidth={1.5} className={styles.icon} aria-hidden />
        <p>We're putting the finishing touches to this part of HELIXA.</p>
      </Card>
    </motion.div>
  )
}

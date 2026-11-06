import { useId, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { fadeUp } from '@/lib/motion'
import styles from './DisclosureCard.module.css'

interface DisclosureCardProps {
  icon: LucideIcon
  title: string
  hint: string
  children: ReactNode
}

/** Collapsed-by-default card for optional detail (preparation advice, sizing guide). */
export function DisclosureCard({ icon: Icon, title, hint, children }: DisclosureCardProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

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
          <Icon size={17} strokeWidth={1.6} />
        </span>
        <span className={styles.heading}>
          <span className={styles.title}>{title}</span>
          <span className={styles.hint}>{hint}</span>
        </span>
        <ChevronDown className={styles.chevron} data-open={open || undefined} size={18} aria-hidden />
      </button>

      <Collapse show={open}>
        <div id={panelId} className={styles.content}>
          {children}
        </div>
      </Collapse>
    </motion.section>
  )
}

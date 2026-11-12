import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Lock, PackageCheck, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { stagger } from '@/lib/motion'
import styles from './AsidePanel.module.css'

interface AsidePanelProps {
  id: string
  icon: LucideIcon
  title: string
  hint: string
  children: ReactNode
}

/** White form panel with an icon header and a "Private" mark (right-hand column of a sub-step). */
export function AsidePanel({ id, icon: Icon, title, hint, children }: AsidePanelProps) {
  return (
    <motion.section className={styles.card} variants={stagger(0.05, 0.15)} aria-labelledby={id}>
      <Reveal className={styles.header}>
        <span className={styles.headerIcon} aria-hidden>
          <Icon size={17} strokeWidth={1.6} />
        </span>
        <div className={styles.heading}>
          <h2 id={id} className={styles.title}>
            {title}
          </h2>
          <p className={styles.hint}>{hint}</p>
        </div>
        <span className={styles.private}>
          <Lock size={11} strokeWidth={2} aria-hidden />
          Private
        </span>
      </Reveal>
      {children}
    </motion.section>
  )
}

/** Reassurance that nothing leaves HELIXA before registration is complete. */
export function DispatchNote({ children }: { children: ReactNode }) {
  return (
    <Reveal className={styles.note} role="note">
      <PackageCheck size={18} strokeWidth={1.6} className={styles.noteIcon} aria-hidden />
      <div>
        <p className={styles.noteTitle}>Nothing is sent yet</p>
        <p className={styles.noteText}>{children}</p>
      </div>
    </Reveal>
  )
}

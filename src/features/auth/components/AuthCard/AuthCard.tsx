import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Card } from '@/components/ui/Card/Card'
import { fadeUp, stagger } from '@/lib/motion'
import styles from './AuthCard.module.css'

interface AuthCardProps {
  eyebrow: string
  title: string
  description?: string
  /** Each child is revealed in sequence; wrap blocks in `Reveal`. */
  children: ReactNode
}

export function AuthCard({ eyebrow, title, description, children }: AuthCardProps) {
  return (
    <Card accent aria-labelledby="auth-card-title">
      <motion.div className={styles.body} variants={stagger(0.07, 0.15)}>
        <motion.header className={styles.header} variants={fadeUp}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 id="auth-card-title" className={styles.title}>
            {title}
          </h2>
          {description && <p className={styles.description}>{description}</p>}
        </motion.header>

        {children}
      </motion.div>
    </Card>
  )
}

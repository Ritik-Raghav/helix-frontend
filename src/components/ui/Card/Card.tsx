import type { ComponentProps, ReactNode } from 'react'
import { motion } from 'motion/react'
import { drawLine, fadeUp } from '@/lib/motion'
import { cx } from '@/lib/cx'
import styles from './Card.module.css'

type CardProps = Omit<ComponentProps<typeof motion.section>, 'children'> & {
  children?: ReactNode
  /** Champagne hairline across the top edge, for flagship cards. */
  accent?: boolean
  /** Use a softer ivory surface for secondary panels. */
  tone?: 'surface' | 'ivory'
}

/** The standard HELIXA card. Reveals with `fadeUp` inside a staggered parent. */
export function Card({ accent = false, tone = 'surface', className, children, ...rest }: CardProps) {
  return (
    <motion.section variants={fadeUp} className={cx(styles.card, styles[tone], className)} {...rest}>
      {accent && <motion.span className={styles.accent} variants={drawLine} aria-hidden />}
      {children}
    </motion.section>
  )
}

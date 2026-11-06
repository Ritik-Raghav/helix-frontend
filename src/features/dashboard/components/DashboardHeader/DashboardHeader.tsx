import { useState } from 'react'
import { motion } from 'motion/react'
import { fadeUp, stagger } from '@/lib/motion'
import styles from './DashboardHeader.module.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

function greeting(hour: number) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** Date eyebrow, serif greeting and a calm one-line summary. */
export function DashboardHeader({ firstName, summary }: { firstName: string; summary: string }) {
  // Fixed for the visit, so the greeting doesn't change mid-render.
  const [now] = useState(() => new Date())
  return (
    <motion.header className={styles.header} variants={stagger(0.08)}>
      <motion.p className={styles.date} variants={fadeUp}>
        {dateFormat.format(now)}
      </motion.p>
      <motion.h1 className={styles.title} variants={fadeUp}>
        {greeting(now.getHours())}, {firstName}
      </motion.h1>
      <motion.p className={styles.summary} variants={fadeUp}>
        {summary}
      </motion.p>
    </motion.header>
  )
}

import { motion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'

/** Tick that draws itself when a step becomes complete. */
export function StepCheck({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5l4.2 4.2L19 7"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.15 }}
      />
    </svg>
  )
}

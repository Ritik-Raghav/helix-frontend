import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { collapse } from '@/lib/motion'

interface CollapseProps {
  show: boolean
  className?: string
  children: ReactNode
}

/**
 * Smoothly expands and collapses inline content such as errors and notices.
 * Keep spacing inside `children` (not on siblings) so it animates too.
 */
export function Collapse({ show, className, children }: CollapseProps) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          className={className}
          variants={collapse}
          initial="hidden"
          animate="visible"
          exit="hidden"
          style={{ overflow: 'hidden' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

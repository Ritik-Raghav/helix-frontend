import type { ComponentProps } from 'react'
import { motion } from 'motion/react'
import { fadeUp } from '@/lib/motion'

type RevealProps = Omit<ComponentProps<typeof motion.div>, 'variants'>

/**
 * Fades and lifts its content into place. Inherits `hidden`/`visible` from the
 * nearest animated parent, so a parent using `stagger()` reveals each in turn.
 */
export function Reveal(props: RevealProps) {
  return <motion.div variants={fadeUp} {...props} />
}

import type { Transition, Variants } from 'motion/react'

/** Long, soft deceleration used across HELIXA for an unhurried, premium feel. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const transitions = {
  gentle: { duration: 0.9, ease: EASE_OUT },
  quick: { duration: 0.35, ease: EASE_OUT },
} satisfies Record<string, Transition>

/** Parent variant that reveals its children one after another. */
export function stagger(staggerChildren = 0.08, delayChildren = 0): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren, delayChildren } },
  }
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: transitions.gentle },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transitions.gentle },
}

/** A thin line drawing itself from the left edge. */
export const drawLine: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: { scaleX: 1, opacity: 1, transition: { duration: 1.2, ease: EASE_OUT } },
}

/** Height-aware enter/exit for inline messages (errors, notices). */
export const collapse: Variants = {
  hidden: { opacity: 0, height: 0 },
  visible: { opacity: 1, height: 'auto', transition: transitions.quick },
}

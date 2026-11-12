import { motion } from 'motion/react'
import { ArrowRight, Droplet, ScanLine, Watch, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { EASE_OUT, fadeUp, stagger } from '@/lib/motion'
import type { Checkout } from '../../api/checkoutApi'
import styles from './CheckoutComplete.module.css'

interface Placed {
  icon: LucideIcon
  title: string
  text: string
  reference?: string | null
}

/** G12: registration complete, with each order and what happens next. */
export function CheckoutComplete({ checkout }: { checkout: Checkout }) {
  const { bloodTest, ring } = checkout
  const placed: Placed[] = [
    {
      icon: Droplet,
      title: 'Blood test sent to the laboratory',
      text: 'Your kit will be posted to you. Take your sample at home and send it back; your results come to your HELIXA record.',
      reference: bloodTest?.labOrderNumber ? `Laboratory order ${bloodTest.labOrderNumber}` : bloodTest?.reference,
    },
    {
      icon: Watch,
      title: ring?.sizingKit ? 'Sizing kit and ring ordered' : 'Monitoring ring ordered',
      text: ring?.sizingKit
        ? 'The HELIXA team sends your sizing kit first, then your ring once you have told us your size.'
        : 'The HELIXA team prepares your ring and lets you know when it is on its way.',
      reference: ring?.reference && `Reference ${ring.reference}`,
    },
    {
      icon: ScanLine,
      title: 'Scan appointment',
      text: 'We will be in touch to arrange your scan at a partner clinic convenient for you.',
    },
  ]

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Registration complete · HELIXA</title>

      <header className={styles.hero}>
        <motion.div variants={fadeUp} className={styles.seal}>
          <svg viewBox="0 0 64 64" aria-hidden>
            <motion.circle
              cx="32"
              cy="32"
              r="30"
              className={styles.sealRing}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.2 }}
            />
            <motion.path
              d="M20 33.5l8 8 16-17"
              className={styles.sealTick}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.9 }}
            />
          </svg>
        </motion.div>
        <motion.div variants={fadeUp}>
          <Chip tone="gold" dot>
            Registration complete
          </Chip>
        </motion.div>
        <motion.h1 variants={fadeUp} className={styles.title}>
          Welcome to HELIXA
        </motion.h1>
        <motion.p variants={fadeUp} className={styles.lead}>
          Your diagnostics are on their way. We will keep you updated at every step.
        </motion.p>
      </header>

      <Card accent className={styles.card} aria-labelledby="placed-title">
        <h2 id="placed-title" className={styles.cardTitle}>
          What happens next
        </h2>
        <motion.ol className={styles.list} variants={stagger(0.08, 0.2)}>
          {placed.map(({ icon: Icon, title, text, reference }, index) => (
            <motion.li key={title} className={styles.item} variants={fadeUp}>
              <span className={styles.itemNumber} aria-hidden>
                {index + 1}
              </span>
              <div className={styles.itemBody}>
                <p className={styles.itemTitle}>{title}</p>
                <p className={styles.itemText}>{text}</p>
                {reference && <p className={styles.itemReference}>{reference}</p>}
              </div>
              <Icon size={20} strokeWidth={1.4} className={styles.itemIcon} aria-hidden />
            </motion.li>
          ))}
        </motion.ol>
      </Card>

      <Reveal className={styles.actions}>
        <ButtonLink to={ROUTES.dashboard} iconEnd={<ArrowRight size={16} aria-hidden />}>
          Go to your dashboard
        </ButtonLink>
      </Reveal>
    </motion.div>
  )
}

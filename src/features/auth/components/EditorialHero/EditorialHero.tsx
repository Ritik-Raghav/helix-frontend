import { useState } from 'react'
import { motion } from 'motion/react'
import { HelixEmblem } from '@/components/brand/HelixEmblem'
import { Chip } from '@/components/ui/Chip/Chip'
import { drawLine, EASE_OUT, fadeIn, fadeUp, stagger } from '@/lib/motion'
import heroImage from '@/assets/images/voyage-suite.webp'
import styles from './EditorialHero.module.css'

const SERVICES = ['Diagnostics', 'Programmes', 'Monitoring', 'Continuing Care'] as const

const wordmark = {
  hidden: { opacity: 0, letterSpacing: '0.42em', filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    letterSpacing: '0.14em',
    filter: 'blur(0px)',
    transition: { duration: 1.8, ease: EASE_OUT },
  },
}

export function EditorialHero() {
  const [imageLoaded, setImageLoaded] = useState(false)

  return (
    <div className={styles.hero}>
      <div className={styles.media} aria-hidden>
        <div className={styles.drift}>
          <motion.img
            ref={(img) => {
              if (img?.complete) setImageLoaded(true)
            }}
            src={heroImage}
            alt=""
            className={styles.image}
            onLoad={() => setImageLoaded(true)}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={imageLoaded ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 2.4, ease: EASE_OUT }}
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div className={styles.scrimTop} />
        <div className={styles.scrimBottom} />
      </div>

      <motion.div className={styles.content} variants={stagger(0.14, 0.2)} initial="hidden" animate="visible">
        <motion.div className={styles.topRow} variants={fadeIn}>
          <Chip tone="gold" dot pulse>
            The Longevity Voyage
          </Chip>
          <span className={styles.location}>Rhine &amp; Moselle</span>
        </motion.div>

        <div className={styles.story}>
          <motion.div className={styles.eyebrow} variants={fadeUp}>
            <HelixEmblem />
            <span>Preventive Medicine &amp; Longevity</span>
          </motion.div>

          <motion.h1 className={styles.wordmark} variants={wordmark}>
            HELIX
          </motion.h1>

          <motion.p className={styles.tagline} variants={fadeUp}>
            Your Health. One Connected Journey.
          </motion.p>

          <motion.span className={styles.rule} variants={drawLine} aria-hidden />

          <motion.ul className={styles.services} variants={fadeUp} aria-label="What HELIX offers">
            {SERVICES.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </motion.ul>

          <motion.div className={styles.programmes} variants={fadeUp}>
            <Chip tone="sage" dot>
              Cellular Advantage™
            </Chip>
            <Chip tone="rose" dot>
              Sacred Vitality™
            </Chip>
            <Chip tone="glass">Personal Health Blueprint™</Chip>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

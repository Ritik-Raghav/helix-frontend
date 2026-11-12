import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <motion.main className={styles.page} variants={stagger(0.1, 0.1)} initial="hidden" animate="visible">
      <title>Page not found · HELIXA</title>

      <Reveal>
        <HelixaEmblem className={styles.emblem} />
      </Reveal>
      <Reveal>
        <p className={styles.eyebrow}>Page unavailable</p>
      </Reveal>
      <Reveal>
        <h1 className={styles.title}>This page is still being prepared</h1>
      </Reveal>
      <Reveal>
        <p className={styles.text}>
          The page you were looking for isn't available yet, or the link may have changed.
        </p>
      </Reveal>
      <Reveal>
        <ButtonLink to={ROUTES.signIn} iconStart={<ArrowLeft size={16} aria-hidden />}>
          Return to sign in
        </ButtonLink>
      </Reveal>
    </motion.main>
  )
}

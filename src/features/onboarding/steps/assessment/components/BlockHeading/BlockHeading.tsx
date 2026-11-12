import { Reveal } from '@/components/motion/Reveal'
import styles from './BlockHeading.module.css'

interface BlockHeadingProps {
  label: string
  hint?: string
}

/** Opens a block of related questions inside a section, e.g. Energy, Sleep and Stress. */
export function BlockHeading({ label, hint }: BlockHeadingProps) {
  return (
    <Reveal className={styles.block}>
      <div className={styles.rule}>
        <h3 className={styles.label}>{label}</h3>
        <span className={styles.line} aria-hidden />
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
    </Reveal>
  )
}

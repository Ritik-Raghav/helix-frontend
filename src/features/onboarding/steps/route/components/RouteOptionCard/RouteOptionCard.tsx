import { motion } from 'motion/react'
import { CircleCheck } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { EASE_OUT } from '@/lib/motion'
import type { RouteOption } from '../../model/routeContent'
import styles from './RouteOptionCard.module.css'

interface RouteOptionCardProps {
  option: RouteOption
  name: string
  selected: boolean
  onSelect: () => void
}

/**
 * One choice in the route radio group. A native radio input keeps arrow-key
 * navigation and screen-reader semantics; the whole card is its label.
 */
export function RouteOptionCard({ option, name, selected, onSelect }: RouteOptionCardProps) {
  const { value, title, eyebrow, tagline, description, Icon, inclusions } = option
  const descriptionId = `route-${value}-description`

  return (
    <Reveal className={styles.wrapper}>
      <label className={styles.card} data-selected={selected || undefined}>
        <input
          type="radio"
          name={name}
          value={value}
          checked={selected}
          onChange={onSelect}
          className="sr-only"
          aria-describedby={descriptionId}
        />

        <span className={styles.accent} aria-hidden />

        <span className={styles.top}>
          <span className={styles.radio} aria-hidden>
            <motion.span
              className={styles.radioDot}
              initial={false}
              animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            />
          </span>
          <span className={styles.eyebrow}>{eyebrow}</span>
        </span>

        <span className={styles.heading}>
          <span className={styles.icon} aria-hidden>
            <Icon size={20} strokeWidth={1.5} />
          </span>
          <span>
            <span className={styles.title}>{title}</span>
            <span className={styles.tagline}>{tagline}</span>
          </span>
        </span>

        <span id={descriptionId} className={styles.description}>
          {description}
        </span>

        <span className={styles.list} role="list">
          {inclusions.map((item) => (
            <span key={item} className={styles.item} role="listitem">
              <CircleCheck size={16} strokeWidth={1.8} className={styles.check} aria-hidden />
              {item}
            </span>
          ))}
        </span>

        <span className={styles.footnote}>Medication charged separately</span>
      </label>
    </Reveal>
  )
}

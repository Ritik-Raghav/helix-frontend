import { useId } from 'react'
import { motion } from 'motion/react'
import { Sparkles, UserRoundPlus } from 'lucide-react'
import { EASE_OUT } from '@/lib/motion'
import type { ChoiceOption } from '../../model/practitionerChoice'
import type { PractitionerChoice as Choice } from '../../model/types'
import { PractitionerAvatar } from '../PractitionerAvatar/PractitionerAvatar'
import styles from './PractitionerChoice.module.css'

interface PractitionerChoiceProps {
  options: ChoiceOption[]
  value: Choice
  onChange: (value: Choice) => void
  /** e.g. "doctor": used in the "first available" and "someone new" descriptions. */
  practitionerNoun: string
  /** Id of the heading that names the group. */
  labelledBy: string
  disabled?: boolean
}

function optionText(option: ChoiceOption, practitionerNoun: string) {
  if (option.kind === 'auto') return { name: 'First available', meta: `Whichever ${practitionerNoun} is free at your time` }
  if (option.kind === 'another') return { name: 'Someone new', meta: `Any other ${practitionerNoun} who is free` }
  return { name: option.practitioner.name, meta: option.practitioner.title ?? '' }
}

/** Radio cards for who the guest would like to see: a practitioner, the first available, or someone new. */
export function PractitionerChoice({
  options,
  value,
  onChange,
  practitionerNoun,
  labelledBy,
  disabled,
}: PractitionerChoiceProps) {
  const name = useId()

  return (
    <div className={styles.grid} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((option) => {
        const selected = option.value === value
        const { name: title, meta } = optionText(option, practitionerNoun)
        const Icon = option.kind === 'another' ? UserRoundPlus : Sparkles
        return (
          <label
            key={option.value}
            className={styles.option}
            data-selected={selected || undefined}
            data-disabled={disabled || undefined}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              disabled={disabled}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.kind === 'person' ? (
              <PractitionerAvatar photoUrl={option.practitioner.photoUrl} size="md" />
            ) : (
              <span className={styles.icon} aria-hidden>
                <Icon size={20} strokeWidth={1.5} />
              </span>
            )}
            <span className={styles.text}>
              {option.kind === 'person' && option.tag && <span className={styles.tag}>{option.tag}</span>}
              <span className={styles.name}>{title}</span>
              {meta && <span className={styles.meta}>{meta}</span>}
            </span>
            <span className={styles.radio} aria-hidden>
              <motion.span
                className={styles.radioDot}
                initial={false}
                animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />
            </span>
          </label>
        )
      })}
    </div>
  )
}

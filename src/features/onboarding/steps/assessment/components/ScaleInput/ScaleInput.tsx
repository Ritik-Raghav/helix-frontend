import type { CSSProperties } from 'react'
import { ChoicePills } from '@/components/ui/ChoicePills/ChoicePills'
import type { ChoiceOption } from '../../model/types'
import styles from './ScaleInput.module.css'

const isPoint = (option: ChoiceOption) => /^\d+$/.test(option.value)

interface ScaleInputProps {
  name: string
  options: readonly ChoiceOption[]
  value: string | null
  onChange: (value: string) => void
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

/** 5-point rating as equal-width numbered steps. Other options (e.g. "Prefer not to answer") sit below. */
export function ScaleInput({ name, options, value, onChange, labelledBy, describedBy, invalid }: ScaleInputProps) {
  const points = options.filter(isPoint)
  const others = options.filter((option) => !isPoint(option))

  return (
    <div className={styles.wrapper}>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={styles.scale}
        style={{ '--points': points.length } as CSSProperties}
      >
        {points.map((option) => {
          const checked = value === option.value
          return (
            <label key={option.value} className={styles.point} data-checked={checked || undefined}>
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={checked}
                onChange={() => onChange(option.value)}
              />
              <span className={styles.number} aria-hidden>
                {option.value}
              </span>
              <span className={styles.label}>{option.label}</span>
            </label>
          )
        })}
      </div>
      {points.length > 1 && (
        <div className={styles.ends} aria-hidden>
          <span>{points[0].label}</span>
          <span>{points[points.length - 1].label}</span>
        </div>
      )}
      {others.length > 0 && (
        <ChoicePills
          name={`${name}-other`}
          options={others}
          value={value && others.some((o) => o.value === value) ? value : null}
          onChange={onChange}
          labelledBy={labelledBy}
        />
      )}
    </div>
  )
}

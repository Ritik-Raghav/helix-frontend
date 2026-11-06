import { Check, PackageSearch } from 'lucide-react'
import type { SizeChoice } from '../../model/ringSchema'
import styles from './SizeSelector.module.css'

interface SizeSelectorProps {
  sizes: readonly number[]
  value: SizeChoice | null
  onChange: (value: SizeChoice) => void
  onBlur?: () => void
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

/** Ring sizes as a grid of radios, with "I don't know my size" (sizing kit) set apart below. */
export function SizeSelector({ sizes, value, onChange, onBlur, labelledBy, describedBy, invalid }: SizeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={styles.group}
    >
      <div className={styles.sizes}>
        {sizes.map((size) => {
          const checked = value === size
          return (
            <label key={size} className={styles.size} data-checked={checked || undefined}>
              <input
                type="radio"
                name="ring-size"
                className="sr-only"
                checked={checked}
                onChange={() => onChange(size)}
                onBlur={onBlur}
                aria-label={`Size ${size}`}
              />
              <span aria-hidden>{size}</span>
            </label>
          )
        })}
      </div>

      <label className={styles.kit} data-checked={value === 'kit' || undefined}>
        <input
          type="radio"
          name="ring-size"
          className="sr-only"
          checked={value === 'kit'}
          onChange={() => onChange('kit')}
          onBlur={onBlur}
          aria-label="I don't know my size: send me a sizing kit first"
        />
        <span className={styles.kitIcon} aria-hidden>
          {value === 'kit' ? <Check size={15} strokeWidth={2.4} /> : <PackageSearch size={16} strokeWidth={1.6} />}
        </span>
        <span>
          <span className={styles.kitTitle}>I don't know my size</span>
          <span className={styles.kitText}>We send a sizing kit first, then your ring.</span>
        </span>
      </label>
    </div>
  )
}

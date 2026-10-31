import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import styles from './NumberInput.module.css'

interface NumberInputProps {
  value: number | null
  onChange: (value: number | null) => void
  min: number
  max: number
  step: number
  unit?: string
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

const decimals = (step: number) => (String(step).split('.')[1] ?? '').length

function parse(text: string, { min, max, step }: Pick<NumberInputProps, 'min' | 'max' | 'step'>): number | null {
  if (text.trim() === '') return null
  const number = Number(text)
  if (!Number.isFinite(number) || number < min || number > max) return null
  const aligned = Math.abs((number - min) / step - Math.round((number - min) / step)) < 1e-9
  return aligned ? number : null
}

/** Number with − / + steppers and a unit. Stores only values inside the range and on a step. */
export function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  unit,
  labelledBy,
  describedBy,
  invalid,
}: NumberInputProps) {
  const [text, setText] = useState(value === null ? '' : String(value))
  const range = { min, max, step }
  const invalidText = text.trim() !== '' && parse(text, range) === null

  const update = (next: string) => {
    setText(next)
    onChange(parse(next, range))
  }

  const nudge = (direction: 1 | -1) => {
    const base = value ?? (direction === 1 ? min - step : max + step)
    const next = Math.min(max, Math.max(min, base + direction * step))
    update(next.toFixed(decimals(step)).replace(/\.0+$/, ''))
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.control} role="group" aria-labelledby={labelledBy}>
        <button
          type="button"
          className={styles.stepper}
          onClick={() => nudge(-1)}
          disabled={value !== null && value <= min}
          aria-label={`Decrease by ${step}`}
        >
          <Minus size={16} strokeWidth={1.8} aria-hidden />
        </button>
        <label className={styles.field}>
          <input
            className={cx(controlClassName, styles.input)}
            inputMode={decimals(step) ? 'decimal' : 'numeric'}
            value={text}
            onChange={(event) => update(event.target.value.replace(/[^\d.]/g, ''))}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-invalid={invalid || invalidText || undefined}
          />
          {unit && (
            <span className={styles.unit} aria-hidden>
              {unit}
            </span>
          )}
        </label>
        <button
          type="button"
          className={styles.stepper}
          onClick={() => nudge(1)}
          disabled={value !== null && value >= max}
          aria-label={`Increase by ${step}`}
        >
          <Plus size={16} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
      {invalidText && (
        <p className={styles.range} role="status">
          Please enter a number from {min} to {max}
          {step < 1 ? `, in steps of ${step}` : ''}.
        </p>
      )}
    </div>
  )
}

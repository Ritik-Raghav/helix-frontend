import { useState } from 'react'
import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import styles from './MeasurementInput.module.css'

type Measure = 'height' | 'weight'
type System = 'metric' | 'imperial'

/** Unit definitions. Values are always stored in cm / kg. */
const UNITS = {
  height: {
    metric: { label: 'cm', parts: [{ unit: 'cm' }] },
    imperial: { label: 'ft · in', parts: [{ unit: 'ft' }, { unit: 'in' }] },
    range: [100, 250] as const,
  },
  weight: {
    metric: { label: 'kg', parts: [{ unit: 'kg' }] },
    imperial: { label: 'st · lb', parts: [{ unit: 'st' }, { unit: 'lb' }] },
    range: [30, 300] as const,
  },
} as const

const CM_PER_IN = 2.54
const KG_PER_LB = 0.45359237

function toParts(measure: Measure, system: System, value: number | null): string[] {
  if (value === null) return system === 'metric' ? [''] : ['', '']
  if (system === 'metric') return [String(Math.round(value * 10) / 10)]
  if (measure === 'height') {
    const inches = Math.round(value / CM_PER_IN)
    return [String(Math.floor(inches / 12)), String(inches % 12)]
  }
  const pounds = Math.round(value / KG_PER_LB)
  return [String(Math.floor(pounds / 14)), String(pounds % 14)]
}

function fromParts(measure: Measure, system: System, parts: string[]): number | null {
  const nums = parts.map((p) => (p.trim() === '' ? 0 : Number(p)))
  if (parts.every((p) => p.trim() === '') || nums.some((n) => Number.isNaN(n) || n < 0)) return null
  const metric =
    system === 'metric'
      ? nums[0]
      : measure === 'height'
        ? (nums[0] * 12 + nums[1]) * CM_PER_IN
        : (nums[0] * 14 + nums[1]) * KG_PER_LB
  const [min, max] = UNITS[measure].range
  return metric >= min && metric <= max ? Math.round(metric * 10) / 10 : null
}

interface MeasurementInputProps {
  measure: Measure
  value: number | null
  onChange: (value: number | null) => void
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

/** Height or weight with a metric / imperial switch. Stores cm or kg. */
export function MeasurementInput({
  measure,
  value,
  onChange,
  labelledBy,
  describedBy,
  invalid,
}: MeasurementInputProps) {
  const [system, setSystem] = useState<System>('metric')
  const [parts, setParts] = useState(() => toParts(measure, 'metric', value))
  const units = UNITS[measure][system]
  const outOfRange = parts.some((p) => p.trim() !== '') && fromParts(measure, system, parts) === null

  const switchTo = (next: System) => {
    if (next === system) return
    setSystem(next)
    setParts(toParts(measure, next, value))
  }

  const updatePart = (index: number, text: string) => {
    const next = parts.map((p, i) => (i === index ? text.replace(/[^\d.]/g, '') : p))
    setParts(next)
    onChange(fromParts(measure, system, next))
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.inputs} role="group" aria-labelledby={labelledBy}>
        {units.parts.map((part, index) => (
          <label key={part.unit} className={styles.part}>
            <input
              className={cx(controlClassName, styles.input)}
              inputMode="decimal"
              value={parts[index] ?? ''}
              onChange={(event) => updatePart(index, event.target.value)}
              aria-describedby={describedBy}
              aria-invalid={invalid || outOfRange || undefined}
              aria-label={part.unit}
            />
            <span className={styles.unit} aria-hidden>
              {part.unit}
            </span>
          </label>
        ))}
      </div>

      <div className={styles.switch} role="radiogroup" aria-label="Units">
        {(['metric', 'imperial'] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={system === option}
            className={styles.switchOption}
            onClick={() => switchTo(option)}
          >
            {UNITS[measure][option].label}
          </button>
        ))}
      </div>

      {outOfRange && (
        <p className={styles.range} role="status">
          Please check this {measure}. It looks outside the usual range.
        </p>
      )}
    </div>
  )
}

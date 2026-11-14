import { useState } from 'react'
import { CheckPills, type CheckOption } from '@/components/ui/CheckPills/CheckPills'
import styles from './OptionPicker.module.css'

/** Options shown before "Show all" (template order puts the most common first). */
const COMMON_COUNT = 6

interface OptionPickerProps {
  name: string
  options: readonly CheckOption[]
  value: readonly string[]
  onChange: (value: string[]) => void
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

/** Long multiple-choice lists: the most common options and "Show all"; ticked options always show. */
export function OptionPicker({ options, ...pills }: OptionPickerProps) {
  const [expanded, setExpanded] = useState(false)
  const regular = options.filter((option) => !option.exclusive)
  const common = new Set(regular.slice(0, COMMON_COUNT).map((option) => option.value))
  const isVisible = (option: CheckOption) => expanded || common.has(option.value)
  const hiddenCount = regular.filter((option) => !pills.value.includes(option.value) && !isVisible(option)).length

  return (
    <CheckPills
      options={options}
      isVisible={isVisible}
      {...pills}
      afterOptions={
        (hiddenCount > 0 || expanded) && (
          <button type="button" className={styles.more} onClick={() => setExpanded((open) => !open)} aria-expanded={expanded}>
            {expanded ? 'Show fewer' : `Show all ${regular.length} options`}
          </button>
        )
      }
    />
  )
}

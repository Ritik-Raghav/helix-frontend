import { Check } from 'lucide-react'
import { cx } from '@/lib/cx'
import { GROUP_LABELS, GROUP_TONES } from '../../model/categories'
import type { ScheduleGroup } from '../../model/types'
import tone from '../tone/tone.module.css'
import styles from './CategoryFilters.module.css'

interface CategoryFiltersProps {
  groups: ScheduleGroup[]
  hidden: ReadonlySet<ScheduleGroup>
  onToggle: (group: ScheduleGroup) => void
}

/** Category chips with their colour dot; all on by default, each one toggles its items. */
export function CategoryFilters({ groups, hidden, onToggle }: CategoryFiltersProps) {
  return (
    <div className={styles.filters} role="group" aria-label="Show categories">
      {groups.map((group) => {
        const on = !hidden.has(group)
        return (
          <button
            key={group}
            type="button"
            className={cx(styles.chip, tone.tone)}
            data-tone={GROUP_TONES[group]}
            data-on={on || undefined}
            aria-pressed={on}
            onClick={() => onToggle(group)}
          >
            <span className={styles.dot} aria-hidden>
              {on && <Check size={10} strokeWidth={3} />}
            </span>
            {GROUP_LABELS[group]}
          </button>
        )
      })}
    </div>
  )
}

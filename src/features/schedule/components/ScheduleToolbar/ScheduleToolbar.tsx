import { ChevronLeft, ChevronRight } from 'lucide-react'
import { FilterTabs } from '@/features/results/components/FilterTabs/FilterTabs'
import type { ScheduleView } from '../../model/types'
import styles from './ScheduleToolbar.module.css'

interface ScheduleToolbarProps {
  views: readonly { value: ScheduleView; label: string }[]
  view: ScheduleView
  onView: (view: ScheduleView) => void
  label: string
  onPrevious: () => void
  onNext: () => void
  onToday: () => void
}

/** View toggle (Day · Week · Month · Agenda) and the date navigator. */
export function ScheduleToolbar({ views, view, onView, label, onPrevious, onNext, onToday }: ScheduleToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <FilterTabs options={views} value={view} onChange={onView} label="Calendar view" />
      <div className={styles.navigator}>
        <button type="button" className={styles.arrow} onClick={onPrevious} aria-label="Previous">
          <ChevronLeft size={18} aria-hidden />
        </button>
        <button type="button" className={styles.today} onClick={onToday}>
          Today
        </button>
        <button type="button" className={styles.arrow} onClick={onNext} aria-label="Next">
          <ChevronRight size={18} aria-hidden />
        </button>
        <p className={styles.label} aria-live="polite">
          {label}
        </p>
      </div>
    </div>
  )
}

import { CircleAlert, CircleCheck, PencilLine } from 'lucide-react'
import { useAssessment } from '../../hooks/useAssessment'
import { followUpProgress, type FollowUpGroup } from '../../model/followUps'
import styles from './FollowUpList.module.css'

interface FollowUpListProps {
  groups: FollowUpGroup[]
  /** The guest tried to continue: unanswered required details are shown as errors. */
  attempted: boolean
  onOpen: (group: FollowUpGroup) => void
}

/** Under a multiple-choice question: one row per ticked option that has follow-up questions. */
export function FollowUpList({ groups, attempted, onOpen }: FollowUpListProps) {
  const { answers } = useAssessment()
  if (!groups.length) return null

  return (
    <ul className={styles.list} aria-label="Details for your answers">
      {groups.map((group) => {
        const { total, answered, missing } = followUpProgress(group, answers)
        const complete = missing.length === 0 && answered > 0
        const state = complete ? 'done' : attempted && missing.length ? 'error' : 'todo'
        const Icon = state === 'done' ? CircleCheck : state === 'error' ? CircleAlert : PencilLine
        return (
          <li key={`${group.parentId}:${group.option}`} className={styles.row} data-state={state}>
            <Icon size={16} strokeWidth={1.8} className={styles.icon} aria-hidden />
            <span className={styles.label}>{group.optionLabel}</span>
            <span className={styles.status}>
              {complete
                ? `${answered} of ${total} answered`
                : missing.length
                  ? state === 'error'
                    ? 'Details needed'
                    : 'Add details'
                  : 'Optional details'}
            </span>
            <button
              type="button"
              className={styles.edit}
              onClick={() => onOpen(group)}
              aria-label={`${complete ? 'Edit' : 'Add'} details for ${group.optionLabel}`}
            >
              {complete ? 'Edit' : 'Add'}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

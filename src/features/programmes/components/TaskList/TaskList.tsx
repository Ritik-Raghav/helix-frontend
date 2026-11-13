import { Check, Stethoscope } from 'lucide-react'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { cx } from '@/lib/cx'
import { formatDate, PROGRAMME_LOOK } from '../../model/content'
import type { PlanTask } from '../../model/types'
import styles from './TaskList.module.css'

interface TaskListProps {
  tasks: PlanTask[]
  /** Ticking only on My Plan; elsewhere the list is read-only. */
  onToggle?: (task: PlanTask, done: boolean) => void
  /** Task currently being saved. */
  savingId?: string | null
}

/** Plan checklist: the guest ticks their own tasks; clinical ones are completed by the HELIXA team. */
export function TaskList({ tasks, onToggle, savingId }: TaskListProps) {
  return (
    <ul className={styles.list}>
      {tasks.map((task) => {
        const done = Boolean(task.completedAt)
        const meta = [
          task.programme ? PROGRAMME_LOOK[task.programme].title : null,
          task.dueAt ? `by ${formatDate(task.dueAt)}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
        return (
          <li key={task.id} className={cx(styles.task, done && styles.done)}>
            {task.isClinical || !onToggle ? (
              <span className={cx(styles.mark, task.isClinical && styles.clinical)} aria-hidden>
                {done ? <Check size={13} strokeWidth={2.4} /> : task.isClinical ? <Stethoscope size={13} strokeWidth={1.8} /> : null}
              </span>
            ) : null}
            <div className={styles.body}>
              {onToggle && !task.isClinical ? (
                <Checkbox
                  label={task.title}
                  checked={done}
                  disabled={savingId === task.id}
                  onChange={(event) => onToggle(task, event.target.checked)}
                />
              ) : (
                <span className={styles.title}>{task.title}</span>
              )}
              {(meta || task.isClinical) && (
                <span className={styles.meta}>
                  {task.isClinical ? `Your HELIXA team completes this${meta ? ` · ${meta}` : ''}` : meta}
                </span>
              )}
              {task.description && <span className={styles.description}>{task.description}</span>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

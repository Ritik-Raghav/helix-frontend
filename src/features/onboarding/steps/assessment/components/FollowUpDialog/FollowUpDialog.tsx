import { useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Dialog } from '@/components/ui/Dialog/Dialog'
import { useAssessment } from '../../hooks/useAssessment'
import { followUpProgress, visibleFollowUps, type FollowUpGroup } from '../../model/followUps'
import { QuestionRenderer } from '../QuestionRenderer/QuestionRenderer'
import styles from './FollowUpDialog.module.css'

interface FollowUpDialogProps {
  group: FollowUpGroup | null
  onClose: () => void
}

/** The follow-up questions for one ticked option (e.g. "Heart disease"), answered in a window. */
export function FollowUpDialog({ group, onClose }: FollowUpDialogProps) {
  const { answers } = useAssessment()
  const [checked, setChecked] = useState(false)
  const progress = group ? followUpProgress(group, answers) : null
  const missing = checked && progress ? progress.missing : []

  const close = () => {
    setChecked(false)
    onClose()
  }

  const done = () => {
    if (progress?.missing.length) {
      setChecked(true)
      return
    }
    close()
  }

  return (
    <Dialog
      open={Boolean(group)}
      onClose={close}
      eyebrow="A few more details"
      title={group?.title ?? ''}
      description={
        group?.kind === 'answer' ? `You answered “${group.rowLabel}”. Your answers save as you go.` : 'Your answers save as you go.'
      }
      footer={
        <>
          {missing.length > 0 && (
            <p className={styles.note} role="status">
              {missing.length === 1 ? '1 required answer missing.' : `${missing.length} required answers missing.`}
            </p>
          )}
          <Button variant="ghost" size="sm" onClick={close}>
            {missing.length ? 'Finish later' : 'Close'}
          </Button>
          <Button size="sm" onClick={done}>
            Done
          </Button>
        </>
      }
    >
      {group && (
        <div className={styles.questions}>
          {visibleFollowUps(group, answers).map((question) => (
            <QuestionRenderer key={question.id} question={question} showError={missing.includes(question.id)} variant="flat" />
          ))}
        </div>
      )}
    </Dialog>
  )
}

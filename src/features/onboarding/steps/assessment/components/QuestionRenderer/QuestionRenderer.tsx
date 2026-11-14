import { useState } from 'react'
import { CheckPills } from '@/components/ui/CheckPills/CheckPills'
import { ChoicePills } from '@/components/ui/ChoicePills/ChoicePills'
import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import { useAssessment } from '../../hooks/useAssessment'
import { isStringList } from '../../model/evaluate'
import { followUpProgress, groupToOpen, isGroupShown, type FollowUpGroup } from '../../model/followUps'
import { isLongList, isRowQuestion } from '../../model/layout'
import { questionIds } from '../../model/questionIds'
import type { AnswerValue, Question, RepeatItem } from '../../model/types'
import { BlockHeading } from '../BlockHeading/BlockHeading'
import { DocumentUploader } from '../DocumentUploader/DocumentUploader'
import { FollowUpList } from '../FollowUpList/FollowUpList'
import { FollowUpPanels } from '../FollowUpPanels/FollowUpPanels'
import { LongTextInput } from '../LongTextInput/LongTextInput'
import { MeasurementInput } from '../MeasurementInput/MeasurementInput'
import { NumberInput } from '../NumberInput/NumberInput'
import { OptionPicker } from '../OptionPicker/OptionPicker'
import { QuestionCard, type QuestionVariant } from '../QuestionCard/QuestionCard'
import { RegistrationSummary } from '../RegistrationSummary/RegistrationSummary'
import { RepeatGroupInput } from '../RepeatGroupInput/RepeatGroupInput'
import { ScaleInput } from '../ScaleInput/ScaleInput'
import styles from './QuestionRenderer.module.css'

const YES_NO = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No' },
] as const

const ERROR_TEXT: Partial<Record<Question['type'], string>> = {
  measurement: 'Please enter a value in the usual range.',
  number: 'Please enter a number in the range shown.',
  shortText: 'Please answer this question.',
  longText: 'Please answer this question.',
  multiChoice: 'Please choose at least one option.',
  repeatGroup: 'Please complete the required details.',
}

interface QuestionRendererProps {
  question: Question
  showError: boolean
  /** `flat` inside a window, `compact` inside a block card (compact sections). */
  variant?: QuestionVariant
  /** Follow-up questions that depend on this answer, answered in a window. */
  followUps?: readonly FollowUpGroup[]
  /** The guest tried to continue (marks unfinished follow-ups). */
  attempted?: boolean
  onOpenFollowUp?: (group: FollowUpGroup) => void
  /** `window`: follow-ups open in a window (summary rows here); `inline`: they unfold here under the answer. */
  followUpMode?: 'window' | 'inline'
}

/** Maps a template question to its control (architecture §4.4). */
export function QuestionRenderer({
  question,
  showError,
  variant = 'card',
  followUps = [],
  attempted = false,
  onOpenFollowUp,
  followUpMode = 'window',
}: QuestionRendererProps) {
  const { answers, setAnswer } = useAssessment()
  // Unfinished follow-ups start unfolded, so what is still needed is in view.
  const [openFollowUps, setOpenFollowUps] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        followUps
          .filter((group) => isGroupShown(group, answers) && followUpProgress(group, answers).missing.length > 0)
          .map((group) => group.key),
      ),
  )
  const toggleFollowUp = (key: string) =>
    setOpenFollowUps((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  if (question.type === 'registrationSummary') return <RegistrationSummary />
  if (question.type === 'heading') return <BlockHeading label={question.label} hint={question.hint} />

  const ids = questionIds(question.id)

  if (question.type === 'documentUpload') {
    return (
      <QuestionCard questionId={question.id} label={question.label} hint={question.hint} required={false} variant={variant}>
        <DocumentUploader labelledBy={ids.label} />
      </QuestionCard>
    )
  }

  const value = answers[question.id] ?? null

  /** Saves the answer and opens the window for follow-ups that this answer just brought in. */
  const answer = (next: AnswerValue) => {
    setAnswer(question.id, next)
    if (!followUps.length) return
    const group = groupToOpen(followUps, answers, { ...answers, [question.id]: next })
    if (!group) return
    if (followUpMode === 'inline') setOpenFollowUps((current) => new Set(current).add(group.key))
    else onOpenFollowUp?.(group)
  }
  const describedBy = [question.hint && ids.hint, showError && ids.error].filter(Boolean).join(' ') || undefined
  const error = showError ? (ERROR_TEXT[question.type] ?? 'Please choose an answer.') : undefined

  const control = (() => {
    switch (question.type) {
      case 'shortText':
        return (
          <input
            className={cx(controlClassName, styles.text)}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => answer(event.target.value)}
            maxLength={question.maxLength}
            placeholder={question.placeholder}
            autoComplete={question.autoComplete ?? 'off'}
            aria-labelledby={ids.label}
            aria-describedby={describedBy}
            aria-invalid={showError || undefined}
          />
        )
      case 'singleChoice':
        if (question.layout === 'scale') {
          return (
            <ScaleInput
              name={question.id}
              options={question.options}
              value={typeof value === 'string' ? value : null}
              onChange={(next) => answer(next)}
              labelledBy={ids.label}
              describedBy={describedBy}
              invalid={showError}
            />
          )
        }
        return (
          <ChoicePills
            name={question.id}
            options={question.options}
            value={typeof value === 'string' ? value : null}
            onChange={(next) => answer(next)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'multiChoice':
        if (variant === 'compact' && isLongList(question)) {
          return (
            <OptionPicker
              name={question.id}
              options={question.options}
              value={isStringList(value) ? value : []}
              onChange={(next) => answer(next.length ? next : null)}
              labelledBy={ids.label}
              describedBy={describedBy}
              invalid={showError}
            />
          )
        }
        return (
          <CheckPills
            name={question.id}
            options={question.options}
            value={isStringList(value) ? value : []}
            onChange={(next) => answer(next.length ? next : null)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'longText':
        return (
          <LongTextInput
            value={typeof value === 'string' ? value : ''}
            onChange={(next) => answer(next)}
            maxLength={question.maxLength}
            placeholder={question.placeholder}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'repeatGroup':
        return (
          <RepeatGroupInput
            questionId={question.id}
            itemLabel={question.itemLabel}
            addLabel={question.addLabel}
            maxItems={question.maxItems}
            fields={question.fields}
            value={Array.isArray(value) ? (value as RepeatItem[]) : []}
            onChange={(next) => answer(next)}
            showErrors={showError}
          />
        )
      case 'yesNo':
        return (
          <ChoicePills
            name={question.id}
            options={YES_NO}
            value={typeof value === 'boolean' ? value : null}
            onChange={(next) => answer(next)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'number':
        return (
          <NumberInput
            value={typeof value === 'number' ? value : null}
            onChange={(next) => answer(next)}
            min={question.min}
            max={question.max}
            step={question.step}
            unit={question.unit}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'measurement':
        return (
          <MeasurementInput
            measure={question.measure}
            value={typeof value === 'number' ? value : null}
            onChange={(next) => answer(next)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
    }
  })()

  return (
    <QuestionCard
      questionId={question.id}
      label={question.label}
      hint={question.hint}
      why={question.why}
      required={question.required}
      error={error}
      variant={variant}
      inline={isRowQuestion(question)}
      footer={
        followUps.length === 0 ? null : followUpMode === 'inline' ? (
          <FollowUpPanels
            groups={followUps.filter((group) => isGroupShown(group, answers))}
            openKeys={openFollowUps}
            onToggle={toggleFollowUp}
            attempted={attempted}
          />
        ) : (
          onOpenFollowUp && (
            <FollowUpList
              groups={followUps.filter((group) => isGroupShown(group, answers))}
              attempted={attempted}
              onOpen={onOpenFollowUp}
            />
          )
        )
      }
    >
      {control}
    </QuestionCard>
  )
}

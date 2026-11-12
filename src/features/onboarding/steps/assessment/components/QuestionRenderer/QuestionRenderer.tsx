import { CheckPills } from '@/components/ui/CheckPills/CheckPills'
import { ChoicePills } from '@/components/ui/ChoicePills/ChoicePills'
import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import { useAssessment } from '../../hooks/useAssessment'
import { isStringList } from '../../model/evaluate'
import { questionIds } from '../../model/questionIds'
import type { Question, RepeatItem } from '../../model/types'
import { BlockHeading } from '../BlockHeading/BlockHeading'
import { DocumentUploader } from '../DocumentUploader/DocumentUploader'
import { LongTextInput } from '../LongTextInput/LongTextInput'
import { MeasurementInput } from '../MeasurementInput/MeasurementInput'
import { NumberInput } from '../NumberInput/NumberInput'
import { QuestionCard } from '../QuestionCard/QuestionCard'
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
}

/** Maps a template question to its control (architecture §4.4). */
export function QuestionRenderer({ question, showError }: QuestionRendererProps) {
  const { answers, setAnswer } = useAssessment()

  if (question.type === 'registrationSummary') return <RegistrationSummary />
  if (question.type === 'heading') return <BlockHeading label={question.label} hint={question.hint} />

  const ids = questionIds(question.id)

  if (question.type === 'documentUpload') {
    return (
      <QuestionCard questionId={question.id} label={question.label} hint={question.hint} required={false}>
        <DocumentUploader labelledBy={ids.label} />
      </QuestionCard>
    )
  }

  const value = answers[question.id] ?? null
  const describedBy = [question.hint && ids.hint, showError && ids.error].filter(Boolean).join(' ') || undefined
  const error = showError ? (ERROR_TEXT[question.type] ?? 'Please choose an answer.') : undefined

  const control = (() => {
    switch (question.type) {
      case 'shortText':
        return (
          <input
            className={cx(controlClassName, styles.text)}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => setAnswer(question.id, event.target.value)}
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
              onChange={(next) => setAnswer(question.id, next)}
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
            onChange={(next) => setAnswer(question.id, next)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'multiChoice':
        return (
          <CheckPills
            name={question.id}
            options={question.options}
            value={isStringList(value) ? value : []}
            onChange={(next) => setAnswer(question.id, next.length ? next : null)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'longText':
        return (
          <LongTextInput
            value={typeof value === 'string' ? value : ''}
            onChange={(next) => setAnswer(question.id, next)}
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
            onChange={(next) => setAnswer(question.id, next)}
            showErrors={showError}
          />
        )
      case 'yesNo':
        return (
          <ChoicePills
            name={question.id}
            options={YES_NO}
            value={typeof value === 'boolean' ? value : null}
            onChange={(next) => setAnswer(question.id, next)}
            labelledBy={ids.label}
            describedBy={describedBy}
            invalid={showError}
          />
        )
      case 'number':
        return (
          <NumberInput
            value={typeof value === 'number' ? value : null}
            onChange={(next) => setAnswer(question.id, next)}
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
            onChange={(next) => setAnswer(question.id, next)}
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
    >
      {control}
    </QuestionCard>
  )
}

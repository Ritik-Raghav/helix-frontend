import { ChoicePills } from '@/components/ui/ChoicePills/ChoicePills'
import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import { useAssessment } from '../../hooks/useAssessment'
import { questionIds } from '../../model/questionIds'
import type { Question } from '../../model/types'
import { MeasurementInput } from '../MeasurementInput/MeasurementInput'
import { QuestionCard } from '../QuestionCard/QuestionCard'
import { RegistrationSummary } from '../RegistrationSummary/RegistrationSummary'
import styles from './QuestionRenderer.module.css'

const YES_NO = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No' },
] as const

const ERROR_TEXT: Partial<Record<Question['type'], string>> = {
  measurement: 'Please enter a value in the usual range.',
  shortText: 'Please answer this question.',
}

interface QuestionRendererProps {
  question: Question
  showError: boolean
}

/** Maps a template question to its control (architecture §4.4). */
export function QuestionRenderer({ question, showError }: QuestionRendererProps) {
  const { answers, setAnswer } = useAssessment()

  if (question.type === 'registrationSummary') return <RegistrationSummary />

  const ids = questionIds(question.id)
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

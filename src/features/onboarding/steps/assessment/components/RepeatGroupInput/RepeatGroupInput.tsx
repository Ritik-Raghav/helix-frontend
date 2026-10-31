import { AnimatePresence, motion } from 'motion/react'
import { Pill, Plus, Trash } from 'lucide-react'
import { Select } from '@/components/ui/Select/Select'
import { TextField } from '@/components/ui/TextField/TextField'
import { EASE_OUT } from '@/lib/motion'
import type { RepeatField, RepeatItem } from '../../model/types'
import styles from './RepeatGroupInput.module.css'

interface RepeatGroupInputProps {
  questionId: string
  itemLabel: string
  addLabel: string
  maxItems?: number
  fields: readonly RepeatField[]
  value: readonly RepeatItem[]
  onChange: (value: RepeatItem[]) => void
  showErrors: boolean
}

const currentMonth = () => new Date().toISOString().slice(0, 7)

/** Repeatable entries (e.g. medications). Always shows at least one blank entry to start from. */
export function RepeatGroupInput({
  questionId,
  itemLabel,
  addLabel,
  maxItems = 20,
  fields,
  value,
  onChange,
  showErrors,
}: RepeatGroupInputProps) {
  const items = value.length ? value : [{}]

  const updateField = (index: number, fieldId: string, fieldValue: string) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [fieldId]: fieldValue } : item)))

  const removeItem = (index: number) => onChange(items.filter((_, i) => i !== index))

  const renderField = (field: RepeatField, item: RepeatItem, index: number) => {
    const fieldValue = item[field.id] ?? ''
    const error = showErrors && field.required && !fieldValue.trim() ? 'Required' : undefined
    const id = `${questionId}-${index}-${field.id}`

    if (field.type === 'select') {
      return (
        <Select
          key={field.id}
          id={id}
          label={field.label}
          placeholder="Choose…"
          options={field.options}
          value={fieldValue}
          onChange={(event) => updateField(index, field.id, event.target.value)}
          error={error}
        />
      )
    }
    return (
      <TextField
        key={field.id}
        id={id}
        label={field.label}
        type={field.type === 'month' ? 'month' : 'text'}
        max={field.type === 'month' ? currentMonth() : undefined}
        maxLength={field.type === 'text' ? field.maxLength : undefined}
        placeholder={field.type === 'text' ? field.placeholder : undefined}
        value={fieldValue}
        onChange={(event) => updateField(index, field.id, event.target.value)}
        error={error}
      />
    )
  }

  return (
    <div className={styles.group}>
      <AnimatePresence initial={false}>
        {items.map((item, index) => (
          <motion.div
            key={index}
            className={styles.item}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
          >
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>
                <span className={styles.itemIcon} aria-hidden>
                  <Pill size={14} strokeWidth={1.8} />
                </span>
                {itemLabel} {String(index + 1).padStart(2, '0')}
              </span>
              {items.length > 1 && (
                <button type="button" className={styles.remove} onClick={() => removeItem(index)}>
                  <Trash size={14} strokeWidth={1.8} aria-hidden />
                  Remove
                  <span className="sr-only">
                    {itemLabel.toLowerCase()} {index + 1}
                  </span>
                </button>
              )}
            </div>
            <div className={styles.fields}>{fields.map((field) => renderField(field, item, index))}</div>
          </motion.div>
        ))}
      </AnimatePresence>

      <button
        type="button"
        className={styles.add}
        onClick={() => onChange([...items, {}])}
        disabled={items.length >= maxItems}
      >
        <Plus size={16} strokeWidth={2} aria-hidden />
        {addLabel}
      </button>
    </div>
  )
}

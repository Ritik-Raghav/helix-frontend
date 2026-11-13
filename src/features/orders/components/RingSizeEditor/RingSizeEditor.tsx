import { useState } from 'react'
import { Check } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { toApiError } from '@/lib/api/errors'
import { cx } from '@/lib/cx'
import { changeRingSize } from '../../api/ordersApi'
import type { RingTracking } from '../../model/types'
import styles from './RingSizeEditor.module.css'

interface RingSizeEditorProps {
  tracking: RingTracking
  onSaved: (tracking: RingTracking) => void
  onCancel: () => void
  /** The ring was dispatched meanwhile: the page reloads the order and explains. */
  onDispatched: (message: string) => void
}

/** G19 "Change size": the size grid, saved straight to the order (only until dispatch). */
export function RingSizeEditor({ tracking, onSaved, onCancel, onDispatched }: RingSizeEditorProps) {
  const [size, setSize] = useState<number | null>(tracking.order.size)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    if (size === null) return setError('Please choose a size.')
    setSaving(true)
    setError(null)
    try {
      onSaved(await changeRingSize(tracking.order.id, size))
    } catch (err) {
      const apiError = toApiError(err)
      if (apiError.code === 'RING_ALREADY_DISPATCHED') return onDispatched(apiError.message)
      setError(
        apiError.kind === 'http' && (apiError.status === 409 || apiError.status === 422)
          ? apiError.message
          : "We couldn't save your size. Please try again.",
      )
      setSaving(false)
    }
  }

  return (
    <div className={styles.editor}>
      <div className={styles.grid} role="radiogroup" aria-label="Ring size">
        {tracking.sizes.map((option) => {
          const checked = option === size
          return (
            <label key={option} className={cx(styles.size, checked && styles.checked)}>
              <input
                type="radio"
                name="ring-size"
                value={option}
                checked={checked}
                onChange={() => setSize(option)}
                className="sr-only"
              />
              {checked && <Check size={12} strokeWidth={2.6} className={styles.tick} aria-hidden />}
              <span>{option}</span>
            </label>
          )
        })}
      </div>
      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
      <div className={styles.buttons}>
        <Button size="sm" onClick={save} loading={saving} disabled={size === null || size === tracking.order.size}>
          Save size
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

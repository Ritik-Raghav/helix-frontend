import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { cx } from '@/lib/cx'
import styles from './OtpInput.module.css'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  /** Accessible name for the group, e.g. "Email verification code". */
  label: string
  length?: number
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
}

const onlyDigits = (text: string) => text.replace(/\D/g, '')

/** One box per digit, with auto-advance, backspace, arrow keys and paste support. */
export function OtpInput({ value, onChange, label, length = 6, invalid, disabled, autoFocus }: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const focusBox = (index: number) => {
    const target = inputs.current[Math.max(0, Math.min(index, length - 1))]
    target?.focus()
    target?.select()
  }

  const writeAt = (index: number, text: string) => {
    const next = [...digits]
    for (const [offset, char] of [...text].entries()) {
      if (index + offset < length) next[index + offset] = char
    }
    onChange(next.join('').slice(0, length))
    focusBox(index + text.length)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      const next = [...digits]
      next[index - 1] = ''
      onChange(next.join(''))
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = onlyDigits(event.clipboardData.getData('text'))
    if (!pasted) return
    event.preventDefault()
    writeAt(index, pasted)
  }

  return (
    <div className={styles.group} role="group" aria-label={label}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el
          }}
          className={cx(styles.box, digit && styles.filled)}
          value={digit}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          aria-label={`${label}, digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onChange={(event) => {
            const typed = onlyDigits(event.target.value)
            if (typed) {
              writeAt(index, typed.slice(-1))
            } else {
              const next = [...digits]
              next[index] = ''
              onChange(next.join(''))
            }
          }}
        />
      ))}
    </div>
  )
}

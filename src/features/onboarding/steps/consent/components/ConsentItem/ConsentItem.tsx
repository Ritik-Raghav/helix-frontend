import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { EASE_OUT } from '@/lib/motion'
import type { ConsentDefinition } from '../../model/types'
import styles from './ConsentItem.module.css'

interface ConsentItemProps {
  consent: ConsentDefinition
  checked: boolean
  onChange: (checked: boolean) => void
}

/** One consent: checkbox + Required/Optional tag + summary + expandable full text. */
export function ConsentItem({ consent, checked, onChange }: ConsentItemProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const summaryId = `${id}-summary`
  const fullTextId = `${id}-full`

  return (
    <div className={styles.item} data-checked={checked || undefined}>
      <div className={styles.row}>
        <Checkbox
          label={<span className={styles.title}>{consent.title}</span>}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={consent.summary ? summaryId : undefined}
          className={styles.checkbox}
        />
        <span className={styles.tag} data-required={consent.required || undefined}>
          {consent.required ? 'Required' : 'Optional'}
        </span>
      </div>

      <div className={styles.body}>
        {consent.summary && (
          <p id={summaryId} className={styles.summary}>
            {consent.summary}
          </p>
        )}
        <button
          type="button"
          className={styles.more}
          aria-expanded={open}
          aria-controls={fullTextId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide full text' : 'Read full text'}
          <motion.span
            className={styles.chevron}
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            aria-hidden
          >
            <ChevronDown size={14} />
          </motion.span>
        </button>
        <Collapse show={open}>
          <p id={fullTextId} className={styles.fullText}>
            {consent.body}
          </p>
        </Collapse>
      </div>
    </div>
  )
}

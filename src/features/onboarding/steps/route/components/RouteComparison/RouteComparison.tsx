import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, CircleCheck, Minus } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Card } from '@/components/ui/Card/Card'
import type { GuestRoute } from '@/features/auth/model/types'
import { EASE_OUT } from '@/lib/motion'
import { COMPARISON_ROWS, ROUTE_OPTIONS, type ComparisonValue } from '../../model/routeContent'
import styles from './RouteComparison.module.css'

function ValueCell({ value }: { value: ComparisonValue }) {
  if (value.kind === 'absent') {
    return (
      <span className={styles.absent}>
        <Minus size={14} aria-hidden />
        <span className="sr-only">Not included</span>
      </span>
    )
  }
  if (value.kind === 'note') return <span className={styles.note}>{value.label}</span>
  return (
    <span className={styles.included}>
      <CircleCheck size={14} strokeWidth={2} aria-hidden />
      {value.label ?? 'Included'}
    </span>
  )
}

/** Expandable side-by-side comparison of the two routes (G04). */
export function RouteComparison({ selected }: { selected: GuestRoute | null }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <Card className={styles.card}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>
          <span className={styles.title}>Compare routes</span>
          <span className={styles.subtitle}>See what each route includes, side by side.</span>
        </span>
        <motion.span
          className={styles.chevron}
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          aria-hidden
        >
          <ChevronDown size={18} />
        </motion.span>
      </button>

      <Collapse show={open}>
        <div id={panelId} className={styles.panel}>
          <table className={styles.table}>
            <caption className="sr-only">What each route includes</caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {ROUTE_OPTIONS.map((option) => (
                  <th key={option.value} scope="col" data-highlight={selected === option.value || undefined}>
                    {option.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map(({ feature, Icon, values }) => (
                <tr key={feature}>
                  <th scope="row">
                    <Icon size={16} strokeWidth={1.6} className={styles.featureIcon} aria-hidden />
                    {feature}
                  </th>
                  {ROUTE_OPTIONS.map((option) => (
                    <td
                      key={option.value}
                      data-label={option.shortTitle}
                      data-highlight={selected === option.value || undefined}
                    >
                      <ValueCell value={values[option.value]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Collapse>
    </Card>
  )
}

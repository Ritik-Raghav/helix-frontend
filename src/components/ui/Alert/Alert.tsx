import type { ReactNode } from 'react'
import { CircleAlert, Info } from 'lucide-react'
import { cx } from '@/lib/cx'
import styles from './Alert.module.css'

type AlertTone = 'error' | 'info'

const ICONS = { error: CircleAlert, info: Info } satisfies Record<AlertTone, unknown>

interface AlertProps {
  tone?: AlertTone
  children: ReactNode
  className?: string
}

export function Alert({ tone = 'info', children, className }: AlertProps) {
  const Icon = ICONS[tone]

  return (
    <div className={cx(styles.alert, styles[tone], className)} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className={styles.icon} size={16} strokeWidth={1.8} aria-hidden />
      <p>{children}</p>
    </div>
  )
}

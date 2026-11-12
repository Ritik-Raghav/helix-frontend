import { cx } from '@/lib/cx'
import styles from './brand.module.css'

interface WordmarkProps {
  size?: 'sm' | 'md'
  className?: string
}

export function Wordmark({ size = 'md', className }: WordmarkProps) {
  return <span className={cx(styles.wordmark, styles[size], className)}>HELIXA</span>
}

import type { CSSProperties } from 'react'
import { cx } from '@/lib/cx'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  radius?: 'sm' | 'md' | 'lg' | 'pill'
  className?: string
}

/** Placeholder block with a soft champagne shimmer (loading state, BR-08). */
export function Skeleton({ width = '100%', height = '1rem', radius = 'sm', className }: SkeletonProps) {
  return <span className={cx(styles.skeleton, styles[radius], className)} style={{ width, height }} aria-hidden />
}

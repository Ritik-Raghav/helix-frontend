import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import styles from './ContentCard.module.css'

interface ContentCardProps {
  id: string
  title: string
  icon?: LucideIcon
  tone?: 'surface' | 'ivory'
  children: ReactNode
}

/** One titled section of approved programme content. */
export function ContentCard({ id, title, icon: Icon, tone = 'surface', children }: ContentCardProps) {
  return (
    <Card tone={tone} className={styles.card} aria-labelledby={id}>
      <h2 id={id} className={styles.title}>
        {Icon && <Icon size={17} strokeWidth={1.6} className={styles.icon} aria-hidden />}
        {title}
      </h2>
      {children}
    </Card>
  )
}

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import styles from './ProfileSection.module.css'

interface ProfileSectionProps {
  id: string
  icon: LucideIcon
  title: string
  description?: ReactNode
  /** Small action at the top right, e.g. "Edit". */
  action?: ReactNode
  tone?: 'surface' | 'ivory'
  children: ReactNode
}

/** One G47 settings block: icon disc, serif title, short description, then its content. The id is the in-page anchor. */
export function ProfileSection({ id, icon: Icon, title, description, action, tone = 'surface', children }: ProfileSectionProps) {
  return (
    <Reveal>
      <section id={id} aria-labelledby={`${id}-title`} className={styles.anchor}>
        <Card tone={tone} className={styles.card}>
          <header className={styles.head}>
            <span className={styles.icon} aria-hidden>
              <Icon size={18} strokeWidth={1.5} />
            </span>
            <div className={styles.titles}>
              <h2 id={`${id}-title`} className={styles.title}>
                {title}
              </h2>
              {description && <p className={styles.description}>{description}</p>}
            </div>
            {action && <div className={styles.action}>{action}</div>}
          </header>
          <div className={styles.body}>{children}</div>
        </Card>
      </section>
    </Reveal>
  )
}

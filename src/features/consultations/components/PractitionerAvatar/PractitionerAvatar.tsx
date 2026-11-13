import { useState } from 'react'
import { UserRound } from 'lucide-react'
import { cx } from '@/lib/cx'
import { photoSrc } from '../../api/consultationsApi'
import styles from './PractitionerAvatar.module.css'

interface PractitionerAvatarProps {
  photoUrl: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/** Round portrait with a gold ring; falls back to a quiet person icon. Decorative: the name is always shown beside it. */
export function PractitionerAvatar({ photoUrl, size = 'md', className }: PractitionerAvatarProps) {
  const [failed, setFailed] = useState(false)
  const src = photoSrc(photoUrl)
  return (
    <span className={cx(styles.avatar, styles[size], className)} aria-hidden>
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <UserRound strokeWidth={1.3} />
      )}
    </span>
  )
}

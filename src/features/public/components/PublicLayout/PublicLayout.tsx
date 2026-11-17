import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { HelixaEmblem } from '@/components/brand/HelixaEmblem'
import { Wordmark } from '@/components/brand/Wordmark'
import { LegalFooter } from '@/components/layout/LegalFooter'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import type { PublicSession } from '../../hooks/usePublicSession'
import styles from './PublicLayout.module.css'

interface PublicLayoutProps {
  session: PublicSession
  children: ReactNode
}

/** Shell for pages open to everyone (Support, Privacy, Terms): frosted header with the lock-up and a way back, then the footer. */
export function PublicLayout({ session, children }: PublicLayoutProps) {
  const back = session.status === 'signed-in' ? { to: session.home, label: 'Back to HELIXA' } : { to: ROUTES.signIn, label: 'Sign in' }
  return (
    <div className={styles.shell}>
      <header className={styles.top}>
        <Link to={back.to} className={styles.lockup} aria-label="HELIXA">
          <HelixaEmblem />
          <Wordmark size="sm" />
        </Link>
        <ButtonLink to={back.to} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          {back.label}
        </ButtonLink>
      </header>
      {children}
      <LegalFooter className={styles.footer} />
    </div>
  )
}

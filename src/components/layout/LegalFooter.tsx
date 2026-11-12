import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cx } from '@/lib/cx'
import styles from './LegalFooter.module.css'

const LINKS = [
  { label: 'Privacy', to: ROUTES.privacy },
  { label: 'Terms', to: ROUTES.terms },
  { label: 'Support', to: ROUTES.support },
] as const

const CURRENT_YEAR = new Date().getFullYear()

export function LegalFooter({ className }: { className?: string }) {
  return (
    <footer className={cx(styles.footer, className)}>
      <div className={styles.row}>
        <p>© {CURRENT_YEAR} HELIXA Longevity Ltd.</p>
        <nav aria-label="Legal" className={styles.links}>
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className={styles.link}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className={styles.disclaimer}>
        HELIXA does not provide emergency care. In an emergency, call your local emergency number.
      </p>
    </footer>
  )
}

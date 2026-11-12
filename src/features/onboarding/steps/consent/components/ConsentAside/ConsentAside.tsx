import { FileDown, ShieldAlert, Undo2 } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { consentDocumentUrl } from '../../api/consentApi'
import styles from './ConsentAside.module.css'

const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(isoDate))

interface ConsentAsideProps {
  version: string
  /** YYYY-MM-DD */
  effectiveAt: string
}

/** Side panel: version, copy to keep, how to withdraw, emergency limitation. */
export function ConsentAside({ version, effectiveAt }: ConsentAsideProps) {
  return (
    <aside className={styles.aside} aria-label="About your consent">
      <Reveal className={styles.panel}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>Consent version</span>
          <span className={styles.version}>
            v{version} · {formatDate(effectiveAt)}
          </span>
        </div>

        <a
          className={styles.download}
          href={consentDocumentUrl(version)}
          download
        >
          <span className={styles.downloadIcon} aria-hidden>
            <FileDown size={16} strokeWidth={1.7} />
          </span>
          <span>
            <span className={styles.downloadTitle}>Download a copy</span>
            <span className={styles.downloadMeta}>PDF · keep for your records</span>
          </span>
        </a>

        <div className={styles.withdraw}>
          <h3 className={styles.withdrawTitle}>
            <Undo2 size={15} strokeWidth={1.8} aria-hidden /> How to withdraw consent
          </h3>
          <p>
            You can withdraw optional consents at any time from your profile. To withdraw a required consent, contact
            the HELIXA team. We will explain how it affects your care.
          </p>
          <p>Withdrawing consent never deletes the reports already in your record.</p>
        </div>
      </Reveal>

      <Reveal className={styles.emergency} role="note">
        <ShieldAlert size={18} strokeWidth={1.7} className={styles.emergencyIcon} aria-hidden />
        <div>
          <p className={styles.emergencyTitle}>HELIXA does not provide emergency care.</p>
          <p className={styles.emergencyText}>
            In an emergency, call your local emergency number (999 in the UK, 112 in the EU).
          </p>
        </div>
      </Reveal>
    </aside>
  )
}

import { motion } from 'motion/react'
import { FileClock } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { ROUTES } from '@/config/routes'
import { PublicLayout } from '@/features/public/components/PublicLayout/PublicLayout'
import { usePublicSession } from '@/features/public/hooks/usePublicSession'
import { fadeUp, stagger } from '@/lib/motion'
import { Link } from 'react-router-dom'
import { PRIVACY } from '../../content/privacy'
import { TERMS } from '../../content/terms'
import type { LegalDocument } from '../../content/types'
import styles from './LegalPage.module.css'

const effectiveDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function LegalArticle({ doc, other }: { doc: LegalDocument; other: { to: string; label: string } }) {
  const session = usePublicSession()
  return (
    <PublicLayout session={session}>
      <title>{`${doc.title} · HELIXA`}</title>
      <motion.main className={styles.main} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
        <motion.header className={styles.hero} variants={stagger(0.08)}>
          <motion.p className={styles.eyebrow} variants={fadeUp}>
            {doc.eyebrow}
          </motion.p>
          <motion.h1 className={styles.title} variants={fadeUp}>
            {doc.title}
          </motion.h1>
          <motion.p className={styles.lead} variants={fadeUp}>
            {doc.intro}
          </motion.p>
          {doc.status === 'approved' && doc.effective && (
            <motion.p className={styles.effective} variants={fadeUp}>
              In effect from {effectiveDate.format(new Date(`${doc.effective}T00:00:00Z`))}
            </motion.p>
          )}
        </motion.header>

        {doc.status === 'draft' && (
          <Reveal className={styles.draft} role="note">
            <FileClock size={18} strokeWidth={1.6} className={styles.draftIcon} aria-hidden />
            <p>
              <strong>Draft for legal review.</strong> This describes how HELIXA works today and is being finalised by our legal
              team. The approved version will replace it before HELIXA opens to guests.
            </p>
          </Reveal>
        )}

        <div className={styles.layout}>
          <Reveal className={styles.toc}>
            <nav aria-label="On this page">
              <p className={styles.tocTitle}>On this page</p>
              <ol className={styles.tocList}>
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.heading}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </Reveal>

          <Reveal className={styles.article}>
            {doc.sections.map((section, index) => (
              <section key={section.id} id={section.id} className={styles.section} aria-labelledby={`${section.id}-heading`}>
                <h2 id={`${section.id}-heading`} className={styles.heading}>
                  <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className={styles.bullets}>
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <p className={styles.related}>
              See also our <Link to={other.to}>{other.label}</Link>. Questions? <Link to={ROUTES.support}>Contact the Concierge Desk</Link>.
            </p>
          </Reveal>
        </div>
      </motion.main>
    </PublicLayout>
  )
}

export function PrivacyPage() {
  return <LegalArticle doc={PRIVACY} other={{ to: ROUTES.terms, label: 'terms of use' }} />
}

export function TermsPage() {
  return <LegalArticle doc={TERMS} other={{ to: ROUTES.privacy, label: 'privacy notice' }} />
}

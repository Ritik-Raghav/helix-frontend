import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Clock3, Mail, MessageSquareText, PhoneCall, Search, ShieldAlert, Stethoscope } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { TextField } from '@/components/ui/TextField/TextField'
import { env } from '@/config/env'
import { composeMessage, ROUTES } from '@/config/routes'
import { fadeUp, stagger } from '@/lib/motion'
import { FaqList } from '../../components/FaqList/FaqList'
import { PublicLayout } from '@/features/public/components/PublicLayout/PublicLayout'
import { usePublicSession, type PublicSession } from '@/features/public/hooks/usePublicSession'
import { searchFaq } from '../../model/faq'
import styles from './SupportPage.module.css'

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

function MessageCard({ session }: { session: PublicSession }) {
  return (
    <article className={`${styles.card} ${styles.primary}`}>
      <span className={styles.icon} aria-hidden>
        <MessageSquareText size={20} strokeWidth={1.5} />
      </span>
      <h2 className={styles.cardTitle}>Send a secure message</h2>
      <p className={styles.cardText}>
        The best way to reach us about your account, orders or care. Messages and files are encrypted, and your team replies in
        HELIXA.
      </p>
      <p className={styles.meta}>
        <Clock3 size={14} aria-hidden /> Typical reply within 1 working day
      </p>
      <div className={styles.cardActions}>
        {session.status === 'checking' && <Skeleton height="2.75rem" width="14rem" radius="pill" />}
        {session.status === 'signed-out' && (
          <ButtonLink to={ROUTES.signIn} size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
            Sign in to send a message
          </ButtonLink>
        )}
        {session.status === 'signed-in' && session.registered && (
          <>
            <ButtonLink to={composeMessage('GENERAL')} size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
              Write to the Concierge Desk
            </ButtonLink>
            <ButtonLink to={composeMessage('CARE_TEAM')} size="sm" variant="ghost" iconStart={<Stethoscope size={15} aria-hidden />}>
              Message your care team
            </ButtonLink>
          </>
        )}
        {session.status === 'signed-in' && !session.registered && (
          <ButtonLink to={session.home} size="sm" iconEnd={<ArrowRight size={15} aria-hidden />}>
            Finish setting up your account
          </ButtonLink>
        )}
      </div>
      {session.status === 'signed-in' && !session.registered && (
        <p className={styles.fine}>Secure messages open once registration is complete.</p>
      )}
    </article>
  )
}

function DirectCard() {
  const { conciergeEmail: email, conciergePhone: phone } = env
  if (!email && !phone) return null
  return (
    <article className={styles.card}>
      <span className={styles.icon} aria-hidden>
        <PhoneCall size={19} strokeWidth={1.5} />
      </span>
      <h2 className={styles.cardTitle}>Call or email the Concierge Desk</h2>
      <p className={styles.cardText}>For help signing in or with an order. Please don't send health details by email.</p>
      <ul className={styles.contacts}>
        {phone && (
          <li>
            <PhoneCall size={15} aria-hidden />
            <a href={telHref(phone)}>{phone}</a>
          </li>
        )}
        {email && (
          <li>
            <Mail size={15} aria-hidden />
            <a href={`mailto:${email}`}>{email}</a>
          </li>
        )}
      </ul>
    </article>
  )
}

/** Public Support page: emergency guidance, how to reach the Concierge Desk, and answers to common questions. */
export function SupportPage() {
  const session = usePublicSession()
  const [query, setQuery] = useState('')
  const topics = useMemo(() => searchFaq(query), [query])
  const searching = query.trim().length > 0

  return (
    <PublicLayout session={session}>
      <title>Support · HELIXA</title>

      <motion.main className={styles.main} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
        <motion.section className={styles.hero} variants={stagger(0.08)}>
          <motion.p className={styles.eyebrow} variants={fadeUp}>
            Concierge Desk
          </motion.p>
          <motion.h1 className={styles.title} variants={fadeUp}>
            {session.status === 'signed-in' && session.firstName ? `How can we help, ${session.firstName}?` : 'How can we help?'}
          </motion.h1>
          <motion.p className={styles.lead} variants={fadeUp}>
            Questions about your account, orders, results or voyage. Find a quick answer below, or write to us and the right
            person will reply.
          </motion.p>
        </motion.section>

        <Reveal className={styles.emergency} role="note">
          <ShieldAlert size={20} strokeWidth={1.6} className={styles.emergencyIcon} aria-hidden />
          <p>
            <strong>Need urgent help?</strong> HELIXA is not an emergency service and nobody monitors your account, messages or
            ring data in real time. If you feel unwell, call your local emergency number: 999 or 112 in the UK and Europe, 911
            in North America.
          </p>
        </Reveal>

        <Reveal className={styles.cards}>
          <MessageCard session={session} />
          <DirectCard />
        </Reveal>

        <Reveal className={styles.faq}>
          <div className={styles.faqHead}>
            <div>
              <h2 className={styles.sectionTitle}>Common questions</h2>
              <p className={styles.sectionText}>Each answer links to the place in HELIXA where you can do it.</p>
            </div>
            <div className={styles.search}>
              <TextField
                label="Search the questions"
                type="search"
                value={query}
                placeholder="For example: password, ring, results"
                onChange={(event) => setQuery(event.target.value)}
                trailing={<Search size={16} aria-hidden />}
              />
            </div>
          </div>

          {topics.length > 0 ? (
            <FaqList topics={topics} expanded={searching} />
          ) : (
            <div className={styles.none} role="status">
              <p className={styles.noneTitle}>No answers match "{query.trim()}"</p>
              <p className={styles.sectionText}>
                Try another word, or send the Concierge Desk a secure message and they will help.
              </p>
            </div>
          )}
        </Reveal>
      </motion.main>
    </PublicLayout>
  )
}

import { motion } from 'motion/react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  FileText,
  Leaf,
  ListChecks,
  MessageSquare,
  Pill,
  RotateCcw,
  Sparkles,
  Sprout,
  Target,
  Utensils,
  Video,
} from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { consultationBookPath, consultationPath, reportPath, ROUTES } from '@/config/routes'
import { PractitionerAvatar } from '@/features/consultations/components/PractitionerAvatar/PractitionerAvatar'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { ContentCard } from '../../components/ContentCard/ContentCard'
import { useProgramme } from '../../hooks/useProgrammes'
import { formatDate, formatDayTime, PLAN_STATUS, PROGRAMME_LOOK, PROGRAMME_STATUS, programmeFromSlug } from '../../model/content'
import type { ProgrammeDetail } from '../../model/types'
import styles from './ProgrammePage.module.css'

const ORDER_STATUS: Record<string, string> = {
  prescription_ready: 'Prescription ready',
  payment_due: 'Payment due',
  processing: 'Being prepared',
  preparing: 'Being prepared',
  approved: 'Approved',
  dispatched: 'On its way',
  delivered: 'Delivered',
  review_due: 'Review due',
  on_hold: 'On hold',
  declined: 'Declined',
  cancelled: 'Cancelled',
}

const CONSULTATION_STATUS: Record<string, string> = {
  booked: 'Booked',
  waiting_room: 'Waiting room',
  in_progress: 'In progress',
  practitioner_delayed: 'Practitioner delayed',
  completed: 'Completed',
  missed: 'Missed',
  declined: 'Declined',
}

function BackLink() {
  return (
    <ButtonLink to={ROUTES.programmes} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
      Programmes
    </ButtonLink>
  )
}

function Detail({ data }: { data: ProgrammeDetail }) {
  const look = PROGRAMME_LOOK[data.type]
  const status = PROGRAMME_STATUS[data.status] ?? PROGRAMME_STATUS.awaiting_review
  const approved = data.approved
  const medical = data.type === 'CELLULAR_ADVANTAGE'
  const Icon = look.icon
  const upcoming = data.nextConsultation

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${look.title} · HELIXA`}</title>

      <Reveal>
        <BackLink />
      </Reveal>

      <motion.header className={cx(styles.band, styles[look.tone])} variants={fadeUp}>
        <div className={styles.bandTop}>
          <span className={styles.icon} aria-hidden>
            <Icon size={22} strokeWidth={1.5} />
          </span>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
        </div>
        <p className={styles.eyebrow}>{look.practitionerType}</p>
        <h1 className={styles.title}>{look.title}</h1>
        <p className={styles.intro}>{look.intro}</p>
        <div className={styles.person}>
          {data.practitioner ? (
            <>
              <PractitionerAvatar photoUrl={data.practitioner.photoUrl} size="md" />
              <span>
                <span className={styles.personName}>{data.practitioner.name}</span>
                <span className={styles.personRole}>{data.practitioner.title ?? look.practitionerType}</span>
              </span>
            </>
          ) : (
            <span className={styles.personRole}>
              {medical ? 'Your HELIXA doctor' : 'Your Ayurvedic practitioner'} is assigned at your first consultation.
            </span>
          )}
        </div>
        <div className={styles.actions}>
          {upcoming ? (
            <ButtonLink to={consultationPath(upcoming.id)} size="sm" iconStart={<CalendarClock size={15} aria-hidden />}>
              Consultation {formatDayTime(upcoming.startsAt)}
            </ButtonLink>
          ) : (
            <ButtonLink to={consultationBookPath(look.slug)} size="sm" iconStart={<Video size={15} aria-hidden />}>
              Book a consultation
            </ButtonLink>
          )}
          <ButtonLink to={ROUTES.messages} size="sm" variant="ghost" iconStart={<MessageSquare size={15} aria-hidden />}>
            Message your {medical ? 'doctor' : 'practitioner'}
          </ButtonLink>
        </div>
      </motion.header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {!approved && (
            <ContentCard id="preparing-title" title="Your programme is being prepared" icon={Sparkles} tone="ivory">
              <p className={styles.text}>{status.text}</p>
              <ol className={styles.steps}>
                <li>Your results arrive and are reviewed by your HELIXA professional.</li>
                <li>You meet them in a private video consultation.</li>
                <li>Your approved findings and recommendations appear here.</li>
              </ol>
            </ContentCard>
          )}

          {approved?.summary && (
            <ContentCard id="summary-title" title="Summary" icon={Sparkles}>
              <p className={styles.lead}>{approved.summary}</p>
            </ContentCard>
          )}

          {approved && approved.findings.length > 0 && (
            <ContentCard id="findings-title" title="Verified findings" icon={ClipboardCheck}>
              <ul className={styles.items}>
                {approved.findings.map((finding) => (
                  <li key={finding.title}>
                    <span className={styles.itemTitle}>{finding.title}</span>
                    {finding.detail && <span className={styles.itemText}>{finding.detail}</span>}
                    {finding.source &&
                      (finding.source.reportId ? (
                        <Link to={reportPath(finding.source.reportId)} className={styles.source}>
                          <FileText size={13} aria-hidden /> {finding.source.label}
                        </Link>
                      ) : (
                        <span className={styles.sourceText}>Source: {finding.source.label}</span>
                      ))}
                  </li>
                ))}
              </ul>
            </ContentCard>
          )}

          {approved && approved.recommendations.length > 0 && (
            <ContentCard id="recommendations-title" title="Recommendations" icon={ListChecks}>
              <ol className={styles.numbered}>
                {approved.recommendations.map((item) => (
                  <li key={item.title}>
                    <span className={styles.itemTitle}>{item.title}</span>
                    {item.detail && <span className={styles.itemText}>{item.detail}</span>}
                  </li>
                ))}
              </ol>
            </ContentCard>
          )}

          {approved?.assessment && (
            <ContentCard id="assessment-title" title="Ayurvedic assessment" icon={Leaf}>
              <dl className={styles.facts}>
                {approved.assessment.constitution && (
                  <div>
                    <dt>Constitution</dt>
                    <dd>{approved.assessment.constitution}</dd>
                  </div>
                )}
              </dl>
              {approved.assessment.context && <p className={styles.text}>{approved.assessment.context}</p>}
            </ContentCard>
          )}

          {approved && approved.therapies.length > 0 && (
            <ContentCard id="therapies-title" title="Therapies" icon={Sprout}>
              <ul className={styles.items}>
                {approved.therapies.map((therapy) => (
                  <li key={therapy.name}>
                    <span className={styles.itemTitle}>{therapy.name}</span>
                    {therapy.detail && <span className={styles.itemText}>{therapy.detail}</span>}
                  </li>
                ))}
              </ul>
            </ContentCard>
          )}

          {approved && (approved.nutrition.length > 0 || approved.lifestyle.length > 0) && (
            <ContentCard id="guidance-title" title="Nutrition and lifestyle" icon={Utensils}>
              {[
                ['Nutrition', approved.nutrition],
                ['Daily routine', approved.lifestyle],
              ]
                .filter(([, items]) => items.length > 0)
                .map(([label, items]) => (
                  <div key={label as string} className={styles.group}>
                    <p className={styles.groupLabel}>{label}</p>
                    <ul className={styles.bullets}>
                      {(items as string[]).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </ContentCard>
          )}

          {approved && approved.monitoring.length > 0 && (
            <ContentCard id="monitoring-title" title="Monitoring plan" icon={CalendarClock}>
              <dl className={styles.facts}>
                {approved.monitoring.map((item) => (
                  <div key={item.what}>
                    <dt>{item.what}</dt>
                    <dd>{item.frequency ?? 'As advised'}</dd>
                  </div>
                ))}
              </dl>
            </ContentCard>
          )}
        </div>

        <aside className={styles.aside}>
          <ContentCard id="goals-title" title="Focus areas" icon={Target} tone="ivory">
            <ul className={cx(styles.goals, styles[look.tone])}>
              {data.goals.map((goal) => (
                <li key={goal}>{goal}</li>
              ))}
            </ul>
          </ContentCard>

          <ContentCard id="support-title" title={medical ? 'Medication' : 'Formulation'} icon={medical ? Pill : Leaf}>
            {medical ? (
              data.prescriptions.length ? (
                <ul className={styles.items}>
                  {data.prescriptions.map((prescription) => (
                    <li key={prescription.id}>
                      <span className={styles.itemTitle}>Prescription issued: {prescription.medicines.join(', ')}</span>
                      <span className={styles.itemText}>
                        {prescription.prescriber} · {formatDate(prescription.issuedAt)} · {ORDER_STATUS[prescription.status] ?? 'In progress'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.text}>No medication prescribed.</p>
              )
            ) : data.formulations.length ? (
              <ul className={styles.items}>
                {data.formulations.map((formulation) => (
                  <li key={formulation.id}>
                    <span className={styles.itemTitle}>Formulation approved: {formulation.name}</span>
                    <span className={styles.itemText}>
                      {formulation.practitioner} · {formatDate(formulation.approvedAt)} · {ORDER_STATUS[formulation.status] ?? 'In progress'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.text}>No formulation recommended.</p>
            )}
            {(medical ? data.prescriptions.length : data.formulations.length) > 0 && (
              <p className={styles.fine}>
                {medical ? 'Medication is' : 'Formulations are'} charged separately. The HELIXA team will guide you through payment
                and delivery.
              </p>
            )}
          </ContentCard>

          <ContentCard id="consultations-title" title="Consultations" icon={Video}>
            {data.consultations.length ? (
              <ul className={styles.consultations}>
                {data.consultations.map((consultation) => (
                  <li key={consultation.id}>
                    <Link to={consultationPath(consultation.id)} className={styles.consultation}>
                      <span>
                        <span className={styles.itemTitle}>{formatDayTime(consultation.startsAt)}</span>
                        <span className={styles.itemText}>
                          {consultation.kind === 'FOLLOW_UP' ? 'Follow-up' : 'Initial'}
                          {consultation.practitionerName ? ` · ${consultation.practitionerName}` : ''}
                          {consultation.notesShared ? ' · Notes shared' : ''}
                        </span>
                      </span>
                      <span className={styles.consultationStatus}>
                        {CONSULTATION_STATUS[consultation.status] ?? consultation.status}
                        <ArrowRight size={14} aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.text}>No consultations yet.</p>
            )}
          </ContentCard>

          <ContentCard id="review-title" title="Your plan" icon={ClipboardCheck} tone="ivory">
            {data.plan ? (
              <>
                <Chip tone={PLAN_STATUS[data.plan.status].tone} dot>
                  {PLAN_STATUS[data.plan.status].label} · version {data.plan.version}
                </Chip>
                {data.plan.section && <p className={styles.text}>{data.plan.section}</p>}
                <ButtonLink to={ROUTES.plan} size="sm" variant="secondary" iconEnd={<ArrowRight size={15} aria-hidden />}>
                  View my plan
                </ButtonLink>
              </>
            ) : (
              <p className={styles.text}>Your plan is prepared after your review and consultations.</p>
            )}
            {data.nextReviewAt && <p className={styles.fine}>Next review: {formatDate(data.nextReviewAt)}</p>}
          </ContentCard>
        </aside>
      </div>
    </motion.div>
  )
}

/** G31 Cellular Advantage™ and G32 Sacred Vitality™: approved content only (BR-04, BR-05). */
export function ProgrammePage() {
  const { slug } = useParams()
  const look = programmeFromSlug(slug)
  if (!look) return <Navigate to={ROUTES.programmes} replace />
  return <ProgrammeLoader key={look.slug} slug={look.slug} />
}

function ProgrammeLoader({ slug }: { slug: 'cellular-advantage' | 'sacred-vitality' }) {
  const { state, retry } = useProgramme(slug)
  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading programme">
        <Skeleton width="8rem" height="2.25rem" radius="pill" />
        <Skeleton height="18rem" radius="lg" />
        <div className={styles.layout}>
          <Skeleton height="20rem" radius="lg" />
          <Skeleton height="20rem" radius="lg" />
        </div>
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className={styles.page}>
        <BackLink />
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          {state.code !== 'NOT_FOUND' && (
            <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
              Try again
            </Button>
          )}
        </Reveal>
      </div>
    )
  }
  return <Detail data={state.data} />
}

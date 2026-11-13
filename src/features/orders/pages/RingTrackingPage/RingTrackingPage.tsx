import { useState } from 'react'
import { motion } from 'motion/react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, LifeBuoy, Link2, Pencil, RotateCcw, Watch } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { ringCopy } from '@/features/dashboard/model/statusCopy'
import { COUNTRY_OPTIONS } from '@/features/onboarding/steps/account/model/countries'
import { fadeUp, stagger } from '@/lib/motion'
import { RingAddressEditor } from '../../components/RingAddressEditor/RingAddressEditor'
import { RingSizeEditor } from '../../components/RingSizeEditor/RingSizeEditor'
import { TrackingTimeline } from '../../components/TrackingTimeline/TrackingTimeline'
import { getRingTracking } from '../../api/ordersApi'
import { useRingTracking } from '../../hooks/useOrders'
import { RING_CURRENT_TEXT } from '../../model/orderCopy'
import type { RingTracking } from '../../model/types'
import styles from './RingTrackingPage.module.css'

const date = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const countryName = (code: string) => COUNTRY_OPTIONS.find((option) => option.value === code)?.label ?? code

function BackLink() {
  return (
    <ButtonLink to={ROUTES.orders} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
      Orders
    </ButtonLink>
  )
}

const NOTICES = { size: 'Your new ring size is saved.', address: 'Your new delivery address is saved.' }

function Tracking({ initial }: { initial: RingTracking }) {
  const [data, setData] = useState(initial)
  const [editing, setEditing] = useState<'size' | 'address' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const { order, canChange } = data
  const copy = ringCopy(order)
  const shipment = order.shipment
  const delivered = order.status === 'delivered' || order.status === 'connected'
  const dispatched = order.status === 'dispatched'

  const saved = (kind: 'size' | 'address') => (next: RingTracking) => {
    setData(next)
    setEditing(null)
    setNotice(NOTICES[kind])
  }
  const dispatchedMeanwhile = (message: string) => {
    setEditing(null)
    setNotice(message)
    getRingTracking(order.id)
      .then(setData)
      .catch(() => setData((current) => ({ ...current, canChange: false })))
  }
  const startEditing = (kind: 'size' | 'address') => {
    setNotice(null)
    setEditing(kind)
  }

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Monitoring ring · HELIXA</title>

      <Reveal>
        <BackLink />
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.p className={styles.eyebrow} variants={fadeUp}>
          <Watch size={14} strokeWidth={1.8} aria-hidden />
          Monitoring ring
        </motion.p>
        <motion.div className={styles.titleRow} variants={fadeUp}>
          <h1 className={styles.title}>{order.title}</h1>
          <Chip tone={copy.tone} dot>
            {copy.chip}
          </Chip>
        </motion.div>
        <motion.p className={styles.lead} variants={fadeUp}>
          {copy.text}
        </motion.p>
      </motion.header>

      {data.issue && (
        <Reveal>
          <Alert tone={data.issue.status === 'returned' ? 'error' : 'info'}>
            {data.issue.status === 'returned'
              ? 'Your ring was returned to us. The HELIXA team will be in touch to arrange delivery again.'
              : 'The HELIXA team is preparing a replacement ring for you.'}
            {data.issue.note ? ` ${data.issue.note}` : ''}
          </Alert>
        </Reveal>
      )}

      <Collapse show={Boolean(notice)}>
        <Alert tone="info">{notice}</Alert>
      </Collapse>

      <div className={styles.layout}>
        <div className={styles.aside}>
          <Card className={styles.card} aria-labelledby="details-title">
            <h2 id="details-title" className={styles.cardTitle}>
              Order details
            </h2>
            <dl className={styles.details}>
              <div>
                <dt>Reference</dt>
                <dd>{order.reference}</dd>
              </div>
              {order.provider && (
                <div>
                  <dt>Provided by</dt>
                  <dd>{order.provider}</dd>
                </div>
              )}
              {order.orderedAt && (
                <div>
                  <dt>Ordered</dt>
                  <dd>{date.format(new Date(order.orderedAt))}</dd>
                </div>
              )}
              <div>
                <dt>Size</dt>
                <dd>{order.size ? order.size : order.sizingKit ? 'Sizing kit first' : 'Not chosen yet'}</dd>
              </div>
              {shipment && (
                <div>
                  <dt>Courier</dt>
                  <dd>
                    {shipment.courier}
                    {shipment.trackingNumber && (
                      <>
                        <br />
                        <span className={styles.mono}>{shipment.trackingNumber}</span>
                      </>
                    )}
                  </dd>
                </div>
              )}
              {shipment?.deliveredAt ? (
                <div>
                  <dt>Delivered</dt>
                  <dd>{date.format(new Date(shipment.deliveredAt))}</dd>
                </div>
              ) : (
                shipment?.expectedAt && (
                  <div>
                    <dt>Expected</dt>
                    <dd>{date.format(new Date(shipment.expectedAt))}</dd>
                  </div>
                )
              )}
            </dl>

            <div className={styles.actions}>
              {shipment?.trackingUrl && !delivered && (
                <ButtonLink
                  to={shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  size="sm"
                  variant="secondary"
                  iconStart={<ExternalLink size={15} aria-hidden />}
                >
                  Track parcel
                </ButtonLink>
              )}
              {delivered ? (
                <ButtonLink to={ROUTES.ring} size="sm" iconStart={<Link2 size={15} aria-hidden />}>
                  {order.status === 'connected' ? 'Open ring' : 'Connect your ring'}
                </ButtonLink>
              ) : (
                <Button size="sm" disabled iconStart={<Link2 size={15} aria-hidden />}>
                  Connect your ring
                </Button>
              )}
              <ButtonLink to={ROUTES.support} size="sm" variant="ghost" iconStart={<LifeBuoy size={15} aria-hidden />}>
                {dispatched ? 'Report a delivery problem' : 'Contact support'}
              </ButtonLink>
            </div>
            {!delivered && <p className={styles.fine}>You can connect your ring once it has arrived.</p>}
          </Card>

          <Card tone="ivory" className={styles.card} aria-labelledby="size-title">
            <div className={styles.cardHead}>
              <h2 id="size-title" className={styles.cardTitle}>
                Ring size
              </h2>
              {canChange && editing !== 'size' && (
                <Button size="sm" variant="ghost" onClick={() => startEditing('size')} iconStart={<Pencil size={14} aria-hidden />}>
                  Change size
                </Button>
              )}
            </div>
            {editing === 'size' ? (
              <RingSizeEditor
                tracking={data}
                onSaved={saved('size')}
                onCancel={() => setEditing(null)}
                onDispatched={dispatchedMeanwhile}
              />
            ) : (
              <p className={styles.text}>
                {order.size
                  ? `Size ${order.size}.`
                  : order.sizingKit
                    ? 'A sizing kit comes first. Once you know your size, choose it here and we will send your ring.'
                    : 'No size chosen yet.'}{' '}
                {canChange ? 'You can change it until your ring is dispatched.' : 'Your ring has been dispatched, so the size is fixed.'}
              </p>
            )}
          </Card>
        </div>

        <div className={styles.main}>
          <Card accent className={styles.card} aria-labelledby="progress-title">
            <h2 id="progress-title" className={styles.cardTitle}>
              Progress
            </h2>
            <TrackingTimeline steps={data.timeline} currentText={RING_CURRENT_TEXT} />
          </Card>

          <Card className={styles.card} aria-labelledby="delivery-title">
            <div className={styles.cardHead}>
              <h2 id="delivery-title" className={styles.cardTitle}>
                Delivery address
              </h2>
              {canChange && editing !== 'address' && (
                <Button size="sm" variant="ghost" onClick={() => startEditing('address')} iconStart={<Pencil size={14} aria-hidden />}>
                  Change address
                </Button>
              )}
            </div>
            {editing === 'address' ? (
              <RingAddressEditor
                tracking={data}
                onSaved={saved('address')}
                onCancel={() => setEditing(null)}
                onDispatched={dispatchedMeanwhile}
              />
            ) : order.address ? (
              <address className={styles.address}>
                {[
                  order.address.line1,
                  order.address.line2,
                  [order.address.city, order.address.region].filter(Boolean).join(', '),
                  order.address.postcode,
                  countryName(order.address.countryCode),
                ]
                  .filter(Boolean)
                  .map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                {order.address.accessNotes && <span className={styles.notes}>{order.address.accessNotes}</span>}
              </address>
            ) : (
              <p className={styles.text}>No delivery address yet. The Concierge Desk can help.</p>
            )}
            {!canChange && order.address && (
              <p className={styles.fine}>Your ring is on its way or delivered, so the address can't be changed here.</p>
            )}
          </Card>
        </div>
      </div>
    </motion.div>
  )
}

/** G19: the monitoring ring from order to delivery, with size and address changes until dispatch. */
export function RingTrackingPage() {
  const { orderId = '' } = useParams()
  const { state, retry } = useRingTracking(orderId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading your ring order">
        <Skeleton width="5rem" height="2.25rem" radius="pill" />
        <Skeleton width="min(28rem, 85%)" height="2.75rem" radius="md" />
        <div className={styles.layout}>
          <Skeleton height="22rem" radius="lg" />
          <Skeleton height="26rem" radius="lg" />
        </div>
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className={styles.page}>
        <title>Monitoring ring · HELIXA</title>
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
  return <Tracking key={state.data.order.id} initial={state.data} />
}

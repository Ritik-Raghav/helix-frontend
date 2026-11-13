import { motion } from 'motion/react'
import { ArrowRight, CalendarClock, FileText, LifeBuoy, Truck } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { bloodTestTrackingPath, reportPath, ringTrackingPath, ROUTES, scheduleItemPath } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import { orderCopy, typeOf } from '../../model/orderCopy'
import type { OrderSummary } from '../../model/types'
import styles from './OrderCard.module.css'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const dayTime = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const trackPath = (order: OrderSummary) =>
  order.trackable === 'blood-test' ? bloodTestTrackingPath(order.id) : order.trackable === 'ring' ? ringTrackingPath(order.id) : null

/** G15: one order with its provider, reference, status, next step and the actions it allows (never "buy"). */
export function OrderCard({ order }: { order: OrderSummary }) {
  const { label, icon: Icon } = typeOf(order.type)
  const copy = orderCopy(order)
  const track = trackPath(order)

  return (
    <motion.li className={styles.card} variants={fadeUp} data-action={order.actionRequired || undefined}>
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden>
          <Icon size={19} strokeWidth={1.6} />
        </span>
        <div className={styles.heading}>
          <p className={styles.type}>{label}</p>
          <h3 className={styles.title}>{order.title}</h3>
          <p className={styles.meta}>
            {[order.provider, order.reference].filter(Boolean).join(' · ')}
            {order.orderedAt && ` · Ordered ${date.format(new Date(order.orderedAt))}`}
          </p>
        </div>
        <Chip tone={copy.tone} dot>
          {copy.chip}
        </Chip>
      </div>

      <p className={styles.next}>
        <span className={styles.nextLabel}>{order.completed ? 'Status' : 'Next'}</span>
        {copy.text}
      </p>

      {(order.appointment || (order.shipment?.trackingUrl && !order.completed)) && (
        <ul className={styles.facts}>
          {order.appointment && (
            <li>
              <CalendarClock size={14} strokeWidth={1.8} aria-hidden />
              {order.appointment.title}: {dayTime.format(new Date(order.appointment.startsAt))}
            </li>
          )}
          {order.shipment?.trackingUrl && !order.completed && (
            <li>
              <Truck size={14} strokeWidth={1.8} aria-hidden />
              {order.shipment.courier}
              {order.shipment.expectedAt && ` · expected ${date.format(new Date(order.shipment.expectedAt))}`}
            </li>
          )}
        </ul>
      )}

      <div className={styles.actions}>
        {track && (
          <ButtonLink to={track} size="sm" variant={order.completed ? 'secondary' : 'primary'} iconEnd={<ArrowRight size={15} aria-hidden />}>
            Track
          </ButtonLink>
        )}
        {order.appointment && (
          <ButtonLink to={scheduleItemPath(order.appointment.id)} size="sm" variant="secondary" iconStart={<CalendarClock size={15} aria-hidden />}>
            View appointment
          </ButtonLink>
        )}
        {order.reportId && (
          <ButtonLink to={reportPath(order.reportId)} size="sm" variant="secondary" iconStart={<FileText size={15} aria-hidden />}>
            View report
          </ButtonLink>
        )}
        <ButtonLink to={ROUTES.support} size="sm" variant="ghost" iconStart={<LifeBuoy size={15} aria-hidden />}>
          Contact {order.type === 'blood_test' || order.type === 'repeat_blood_test' ? 'laboratory' : 'support'}
        </ButtonLink>
      </div>
    </motion.li>
  )
}

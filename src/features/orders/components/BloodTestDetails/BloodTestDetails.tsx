import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { ExternalLink, FileText, LifeBuoy, PackageCheck } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { reportPath, ROUTES } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import type { BloodTestTracking } from '../../model/types'
import styles from './BloodTestDetails.module.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

const appointmentTime = (isoDate: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(isoDate))

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

interface BloodTestDetailsProps {
  data: BloodTestTracking
  onConfirmReceipt: () => void
  confirming: boolean
}

/** G16 summary card: order facts plus the actions available at this stage. */
export function BloodTestDetails({ data, onConfirmReceipt, confirming }: BloodTestDetailsProps) {
  const { order, appointment } = data
  const address = order.address
    ? [order.address.line1, order.address.line2, order.address.city, order.address.postcode].filter(Boolean).join(', ')
    : null

  return (
    <motion.section className={styles.card} variants={fadeUp} aria-labelledby="order-details-title">
      <h2 id="order-details-title" className={styles.title}>
        Order details
      </h2>

      <dl className={styles.list}>
        {order.laboratory && <Row label="Laboratory">{order.laboratory}</Row>}
        {order.labOrderNumber && <Row label="Laboratory order">{order.labOrderNumber}</Row>}
        {order.kitId && <Row label="Kit">{order.kitId}</Row>}
        {order.orderedAt && <Row label="Ordered">{dateFormat.format(new Date(order.orderedAt))}</Row>}
        {address && <Row label="Delivered to">{address}</Row>}
        {appointment && (
          <Row label={appointment.title}>
            {appointment.status === 'cancelled'
              ? 'Cancelled'
              : appointmentTime(appointment.startsAt, appointment.timezone)}
          </Row>
        )}
        {appointment?.location && (
          <Row label="Location">{[appointment.location, appointment.address].filter(Boolean).join(', ')}</Row>
        )}
        <Row label="HELIXA reference">{order.reference}</Row>
      </dl>

      <div className={styles.actions}>
        {data.canConfirmKitReceipt && (
          <Button
            fullWidth
            onClick={onConfirmReceipt}
            loading={confirming}
            loadingLabel="Confirming"
            iconStart={<PackageCheck size={16} aria-hidden />}
          >
            I've received my kit
          </Button>
        )}
        {order.tracking && (
          <a className={styles.external} href={order.tracking.url} target="_blank" rel="noreferrer noopener">
            Track your parcel with {order.tracking.carrier}
            <ExternalLink size={14} aria-hidden />
          </a>
        )}
        {data.reportId ? (
          <ButtonLink
            to={reportPath(data.reportId)}
            variant="secondary"
            fullWidth
            iconStart={<FileText size={16} aria-hidden />}
          >
            View your results
          </ButtonLink>
        ) : (
          <Button variant="secondary" fullWidth disabled iconStart={<FileText size={16} aria-hidden />}>
            Results not yet available
          </Button>
        )}
        <ButtonLink to={ROUTES.support} variant="ghost" size="sm" iconStart={<LifeBuoy size={15} aria-hidden />}>
          Contact the Concierge Desk
        </ButtonLink>
      </div>
    </motion.section>
  )
}

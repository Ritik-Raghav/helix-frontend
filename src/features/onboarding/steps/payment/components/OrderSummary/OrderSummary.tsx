import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Droplet, Pill, Watch, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import type { CollectionAddress } from '../../../diagnostics/model/types'
import type { Checkout } from '../../api/checkoutApi'
import styles from './OrderSummary.module.css'

const formatAddress = (address: CollectionAddress | null) =>
  address ? [address.line1, address.line2, address.city, address.postcode].filter(Boolean).join(', ') : null

interface ItemProps {
  icon: LucideIcon
  title: string
  detail: ReactNode
  address: string | null
  reference: string | null
  editTo: string
  missingText: string
}

function SummaryItem({ icon: Icon, title, detail, address, reference, editTo, missingText }: ItemProps) {
  return (
    <Reveal className={styles.item}>
      <span className={styles.itemIcon} aria-hidden>
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <div className={styles.itemBody}>
        <div className={styles.itemHeader}>
          <h3 className={styles.itemTitle}>{title}</h3>
          <Link to={editTo} className={styles.edit}>
            {reference ? 'Edit' : 'Add details'}
          </Link>
        </div>
        {reference ? (
          <>
            <p className={styles.itemDetail}>{detail}</p>
            {address && <p className={styles.itemMeta}>Delivered to {address}</p>}
            <p className={styles.itemMeta}>Reference {reference}</p>
          </>
        ) : (
          <p className={styles.missing}>{missingText}</p>
        )}
      </div>
      <span className={styles.included}>Included</span>
    </Reveal>
  )
}

/** G10/G11: the diagnostics about to be ordered, shown as one package (BR-01). */
export function OrderSummary({ checkout, inclusion }: { checkout: Checkout; inclusion: 'package' | 'membership' }) {
  const { bloodTest, ring } = checkout
  const ringDetail = ring?.sizingKit ? 'Sizing kit first, then your ring' : `Size ${ring?.size}`

  return (
    <Card accent className={styles.card} aria-labelledby="summary-title">
      <motion.div className={styles.body} variants={stagger(0.06, 0.1)}>
        <Reveal className={styles.header}>
          <h2 id="summary-title" className={styles.title}>
            Included in your HELIXA {inclusion}
          </h2>
          <Chip tone="gold" dot>
            Test mode
          </Chip>
        </Reveal>

        <div className={styles.items}>
          <SummaryItem
            icon={Droplet}
            title="Blood test"
            detail={bloodTest?.panelName}
            address={formatAddress(bloodTest?.address ?? null)}
            reference={bloodTest?.reference ?? null}
            editTo={ROUTES.onboarding.diagnosticsBloodTest}
            missingText="Add where the laboratory should send your kit."
          />
          <SummaryItem
            icon={Watch}
            title="Monitoring ring"
            detail={ringDetail}
            address={formatAddress(ring?.address ?? null)}
            reference={ring?.reference ?? null}
            editTo={ROUTES.onboarding.diagnosticsRing}
            missingText="Choose your size and delivery address."
          />
        </div>

        <Reveal className={styles.medication}>
          <Pill size={15} strokeWidth={1.7} aria-hidden />
          Medication is charged separately and is not included in this payment.
        </Reveal>

        <Reveal className={styles.testMode} role="note">
          Online payment isn't connected yet. Confirming places your orders without taking a payment: your blood test
          goes to the laboratory and your ring order to the HELIXA team.
        </Reveal>
      </motion.div>
    </Card>
  )
}

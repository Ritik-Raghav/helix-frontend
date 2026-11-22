import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Check, Droplet, Pill, Watch } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { fadeUp, stagger } from '@/lib/motion'
import { RING_NAME } from '../../../diagnostics/model/ringContent'
import { addressLine } from '../../../diagnostics/model/summary'
import type { Checkout } from '../../api/checkoutApi'
import styles from './PackageDetails.module.css'

const DEFAULT_INCLUSIONS = ['Blood test', 'Monitoring ring']

/** G11: what the guest is paying for (BR-01: the diagnostics are part of it, never priced on their own). */
export function PackageDetails({ checkout, inclusion }: { checkout: Checkout; inclusion: 'package' | 'membership' }) {
  const { bloodTest, ring, payment } = checkout
  const product = payment?.product
  const inclusions = product?.inclusions.length ? product.inclusions : DEFAULT_INCLUSIONS
  const ringDetail = ring?.sizingKit ? 'Sizing kit first' : ring?.size ? `Size ${ring.size}` : null

  return (
    <motion.article className={styles.card} variants={stagger(0.06)} aria-labelledby="package-title">
      <motion.header className={styles.head} variants={fadeUp}>
        <p className={styles.eyebrow}>{inclusion === 'membership' ? 'Your membership' : 'Your package'}</p>
        <h2 id="package-title" className={styles.title}>
          {product?.name ?? `Your HELIXA ${inclusion}`}
        </h2>
        {product?.description && <p className={styles.description}>{product.description}</p>}
      </motion.header>

      <motion.section className={styles.section} variants={fadeUp} aria-labelledby="included-heading">
        <h3 id="included-heading" className={styles.sectionTitle}>
          Included
        </h3>
        <ul className={styles.list}>
          {inclusions.map((item) => (
            <li key={item} className={styles.item}>
              <span className={styles.check} aria-hidden>
                <Check size={13} strokeWidth={2.4} />
              </span>
              <span className={styles.itemName}>{item}</span>
              <span className={styles.included}>Included</span>
            </li>
          ))}
          <li className={styles.item}>
            <span className={styles.separate} aria-hidden>
              <Pill size={13} strokeWidth={1.8} />
            </span>
            <span className={styles.itemName}>Medication, if prescribed</span>
            <span className={styles.charged}>Charged separately</span>
          </li>
        </ul>
      </motion.section>

      <motion.section className={styles.section} variants={fadeUp} aria-labelledby="delivery-heading">
        <div className={styles.sectionHead}>
          <h3 id="delivery-heading" className={styles.sectionTitle}>
            Your diagnostics
          </h3>
          <Link to={ROUTES.onboarding.diagnosticsSummary} className={styles.edit}>
            Edit
          </Link>
        </div>
        <dl className={styles.orders}>
          <div className={styles.order}>
            <dt>
              <Droplet size={15} strokeWidth={1.7} aria-hidden />
              {bloodTest?.panelName ?? 'Blood test'}
            </dt>
            <dd>{addressLine(bloodTest?.address ?? null) ?? 'Not set up yet'}</dd>
          </div>
          <div className={styles.order}>
            <dt>
              <Watch size={15} strokeWidth={1.7} aria-hidden />
              {RING_NAME}
            </dt>
            <dd>{[ringDetail, addressLine(ring?.address ?? null)].filter(Boolean).join(' · ') || 'Not set up yet'}</dd>
          </div>
        </dl>
        <p className={styles.note}>Your kit and ring are only sent once your registration is complete.</p>
      </motion.section>
    </motion.article>
  )
}

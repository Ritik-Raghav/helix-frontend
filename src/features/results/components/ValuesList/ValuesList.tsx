import { motion } from 'motion/react'
import { CircleDashed, ShieldCheck } from 'lucide-react'
import { fadeUp, stagger } from '@/lib/motion'
import type { ReportDetail, StructuredValue } from '../../model/types'
import styles from './ValuesList.module.css'

const POSITION_LABEL = { below: 'Below range', within: 'Within range', above: 'Above range' } as const

function ValueRow({ value }: { value: StructuredValue }) {
  const unverified = value.verification === 'unverified'
  return (
    <li className={styles.row} data-unverified={unverified || undefined}>
      <div className={styles.name}>
        <span>{value.name}</span>
        {unverified ? (
          <span className={styles.unverified} title="Copied automatically from the laboratory report; not yet checked by HELIXA">
            <CircleDashed size={12} strokeWidth={2} aria-hidden />
            Unverified
          </span>
        ) : (
          <span className={styles.verified}>
            <ShieldCheck size={12} strokeWidth={2} aria-hidden />
            Verified
          </span>
        )}
      </div>
      <p className={styles.value}>
        <span className={styles.number}>{value.value ?? '—'}</span>
        {value.unit && <span className={styles.unit}>{value.unit}</span>}
      </p>
      <p className={styles.range}>
        {value.reference ? (
          <>
            <span className={styles.rangeLabel}>Range</span> {value.reference}
          </>
        ) : (
          <span className={styles.rangeLabel}>No range given</span>
        )}
      </p>
      <p className={styles.position} data-position={value.position ?? undefined}>
        {value.position ? POSITION_LABEL[value.position] : ''}
      </p>
    </li>
  )
}

/** G23 structured values, grouped by area; unverified values are visually distinct (BR-12). */
export function ValuesList({ groups, unverifiedCount }: Pick<ReportDetail, 'unverifiedCount'> & { groups: ReportDetail['valueGroups'] }) {
  if (!groups.length) return null

  return (
    <motion.section className={styles.card} variants={fadeUp} aria-labelledby="values-title">
      <div className={styles.header}>
        <h2 id="values-title" className={styles.title}>
          Values from your report
        </h2>
        {unverifiedCount > 0 && (
          <p className={styles.note}>
            These values are copied automatically from the laboratory report and haven't yet been checked by HELIXA. If
            anything differs, the original report is correct. Ranges are the laboratory's own.
          </p>
        )}
      </div>

      <motion.div className={styles.groups} variants={stagger(0.05)}>
        {groups.map((group) => (
          <motion.div key={group.id} className={styles.group} variants={fadeUp}>
            <h3 className={styles.groupTitle}>{group.label}</h3>
            <ul className={styles.rows}>
              {group.values.map((value) => (
                <ValueRow key={value.id} value={value} />
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  )
}

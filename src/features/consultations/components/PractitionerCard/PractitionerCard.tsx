import { motion } from 'motion/react'
import { Languages } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp } from '@/lib/motion'
import { PROGRAMMES } from '../../model/programmes'
import type { PractitionerProfile } from '../../model/types'
import { PractitionerAvatar } from '../PractitionerAvatar/PractitionerAvatar'
import styles from './PractitionerCard.module.css'

/** A published practitioner profile: portrait, name, title, qualifications, About, specialties and languages. */
export function PractitionerCard({ practitioner }: { practitioner: PractitionerProfile }) {
  const programme = PROGRAMMES[practitioner.programme]
  return (
    <motion.article className={styles.card} variants={fadeUp} aria-labelledby={`practitioner-${practitioner.id}`}>
      <div className={styles.head}>
        <PractitionerAvatar photoUrl={practitioner.photoUrl} size="lg" />
        <div className={styles.identity}>
          <p className={styles.title}>{practitioner.title ?? programme.practitionerType}</p>
          <h3 id={`practitioner-${practitioner.id}`} className={styles.name}>
            {practitioner.name}
          </h3>
          {practitioner.qualifications && <p className={styles.qualifications}>{practitioner.qualifications}</p>}
        </div>
      </div>
      {practitioner.bio && <p className={styles.bio}>{practitioner.bio}</p>}
      {practitioner.specialties.length > 0 && (
        <ul className={styles.specialties} aria-label="Specialties">
          {practitioner.specialties.map((specialty) => (
            <li key={specialty}>
              <Chip tone={programme.tone}>{specialty}</Chip>
            </li>
          ))}
        </ul>
      )}
      {practitioner.languages.length > 0 && (
        <p className={styles.languages}>
          <Languages size={14} strokeWidth={1.7} aria-hidden />
          <span className="sr-only">Languages: </span>
          {practitioner.languages.join(' · ')}
        </p>
      )}
    </motion.article>
  )
}

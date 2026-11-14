import { Building2, Share2, Stethoscope, Watch } from 'lucide-react'
import { formatDay } from '../../model/format'
import type { Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './SharingList.module.css'

interface SharingListProps {
  sharing: Profile['sharing']
  ringShared: boolean | null
}

/** G47 who can see what: the HELIXA care team, the providers involved in the guest's orders, and ring data. */
export function SharingList({ sharing, ringShared }: SharingListProps) {
  return (
    <ProfileSection
      id="sharing"
      icon={Share2}
      title="Data sharing"
      description="Each provider receives only what it needs for its part of your care, such as your name, address and the test ordered."
    >
      <ul className={shared.list}>
        <li className={shared.row}>
          <Stethoscope size={18} strokeWidth={1.5} className={styles.icon} aria-hidden />
          <div className={shared.rowMain}>
            <p className={shared.rowTitle}>HELIXA care team</p>
            <p className={shared.text}>Authorised doctors, practitioners and the Concierge Desk. Every view of your record is logged.</p>
          </div>
        </li>
        {sharing.map((provider) => (
          <li key={provider.id} className={shared.row}>
            <Building2 size={18} strokeWidth={1.5} className={styles.icon} aria-hidden />
            <div className={shared.rowMain}>
              <p className={shared.rowTitle}>{provider.name}</p>
              <p className={shared.text}>
                {provider.role}
                {provider.since ? ` · since ${formatDay(provider.since)}` : ''}
              </p>
            </div>
          </li>
        ))}
        {ringShared !== null && (
          <li className={shared.row}>
            <Watch size={18} strokeWidth={1.5} className={styles.icon} aria-hidden />
            <div className={shared.rowMain}>
              <p className={shared.rowTitle}>Ring data</p>
              <p className={shared.text}>
                {ringShared
                  ? 'Shared with your HELIXA care team. To stop new data arriving, disconnect the ring below.'
                  : 'Not shared with your care team.'}
              </p>
            </div>
          </li>
        )}
      </ul>
      {sharing.length === 0 && (
        <p className={shared.fine}>No outside providers have received your details yet. They appear here once an order is placed.</p>
      )}
    </ProfileSection>
  )
}

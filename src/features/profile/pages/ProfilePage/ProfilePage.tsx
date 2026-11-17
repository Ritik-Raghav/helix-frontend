import { motion } from 'motion/react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { useAppSession } from '@/features/app/session/useAppSession'
import { getRingOverview } from '@/features/ring/api/ringApi'
import { useRemote } from '@/hooks/useRemote'
import { stagger } from '@/lib/motion'
import { getProfile } from '../../api/profileApi'
import { AddressBook } from '../../components/AddressBook/AddressBook'
import { CloseAccount } from '../../components/CloseAccount/CloseAccount'
import { ConsentList } from '../../components/ConsentList/ConsentList'
import { DataExport } from '../../components/DataExport/DataExport'
import { DeviceCard } from '../../components/DeviceCard/DeviceCard'
import { HelpCard } from '../../components/HelpCard/HelpCard'
import { NotificationSettings } from '../../components/NotificationSettings/NotificationSettings'
import { PersonalDetails } from '../../components/PersonalDetails/PersonalDetails'
import { ProfileNav } from '../../components/ProfileNav/ProfileNav'
import { RouteCard } from '../../components/RouteCard/RouteCard'
import { SecurityPanel } from '../../components/SecurityPanel/SecurityPanel'
import { SharingList } from '../../components/SharingList/SharingList'
import { formatDay, ROUTE_TEXT } from '../../model/format'
import styles from './ProfilePage.module.css'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase())
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join('')

/** G47 Profile, consent, privacy, devices and support. */
export function ProfilePage() {
  const { signOut, updateUser } = useAppSession()
  const profile = useRemote(getProfile, 'profile', "We couldn't load your profile.")
  const ring = useRemote(getRingOverview, 'ring', "We couldn't load your ring.")
  const replace = profile.replace

  return (
    <motion.div className={styles.page} variants={stagger(0.08, 0.04)} initial="hidden" animate="visible">
      <title>Profile · HELIXA</title>
      <Reveal>
        <header className={styles.header}>
          <div className={styles.intro}>
            <h1 className={styles.title}>Profile</h1>
            <p className={styles.lead}>Your details, privacy choices and account settings.</p>
          </div>
          {profile.state.status === 'ready' && (
            <div className={styles.identity}>
              <span className={styles.monogram} aria-hidden>
                {initials(profile.state.data.details.fullName)}
              </span>
              <div className={styles.who}>
                <p className={styles.name}>{profile.state.data.details.fullName}</p>
                <p className={styles.meta}>
                  {[
                    profile.state.data.route.current ? ROUTE_TEXT[profile.state.data.route.current].label : null,
                    `Member since ${formatDay(profile.state.data.details.memberSince)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>
          )}
        </header>
      </Reveal>

      {profile.state.status === 'loading' && (
        <div className={styles.loading} aria-busy="true" aria-label="Loading your profile">
          <Skeleton height={44} radius="pill" />
          <Skeleton height={260} radius="lg" />
          <Skeleton height={220} radius="lg" />
        </div>
      )}

      {profile.state.status === 'error' && (
        <div className={styles.error}>
          <Alert tone="error">{profile.state.message}</Alert>
          <Button variant="ghost" size="sm" onClick={profile.retry}>
            Try again
          </Button>
        </div>
      )}

      {profile.state.status === 'ready' && (
        <div className={styles.layout}>
          <ProfileNav />
          <div className={styles.sections}>
            <PersonalDetails
              details={profile.state.data.details}
              onSaved={(result) => {
                replace(result.profile)
                updateUser(result.user)
              }}
            />
            <AddressBook addresses={profile.state.data.addresses} onSaved={replace} />
            <div className={styles.pair}>
              <RouteCard route={profile.state.data.route} onChanged={replace} />
              <SharingList
                sharing={profile.state.data.sharing}
                ringShared={ring.state.status === 'ready' && ring.state.data.state !== 'no_order' ? ring.state.data.shared : null}
              />
            </div>
            <ConsentList />
            <div className={styles.pair}>
              <NotificationSettings channels={profile.state.data.notifications} onSaved={replace} />
              <DeviceCard ring={ring.state} onChanged={ring.replace} onRetry={ring.retry} />
            </div>
            <SecurityPanel />
            <div className={styles.pair}>
              <DataExport request={profile.state.data.requests.export} onRequested={replace} />
              <CloseAccount request={profile.state.data.requests.closure} onChanged={replace} />
            </div>
            <HelpCard onSignOut={() => void signOut()} />
          </div>
        </div>
      )}
    </motion.div>
  )
}

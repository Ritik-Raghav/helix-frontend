import { LifeBuoy, LogOut, MessageSquareText, PhoneCall } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { composeMessage } from '@/config/routes'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './HelpCard.module.css'

interface HelpCardProps {
  onSignOut: () => void
}

/** G47 help: the Concierge Desk, the emergency-care limitation and sign out. */
export function HelpCard({ onSignOut }: HelpCardProps) {
  return (
    <ProfileSection
      id="help"
      icon={LifeBuoy}
      title="Help"
      description="Questions about your account, orders or care? Write to the Concierge Desk from Messages; replies usually arrive within one working day."
    >
      <div className={shared.actions}>
        <ButtonLink to={composeMessage('GENERAL')} variant="secondary" size="sm" iconStart={<MessageSquareText size={15} aria-hidden />}>
          Message the Concierge Desk
        </ButtonLink>
      </div>

      <div className={styles.emergency} role="note">
        <PhoneCall size={18} strokeWidth={1.6} className={styles.emergencyIcon} aria-hidden />
        <p className={shared.text}>
          <strong className={styles.strong}>HELIXA is not an emergency service.</strong> Nobody monitors your account, messages
          or ring data in real time. If you feel unwell or need urgent help, call your local emergency number (999 or 112 in
          the UK and Europe, 911 in North America).
        </p>
      </div>

      <Button variant="ghost" size="sm" className={styles.signOut} iconStart={<LogOut size={15} aria-hidden />} onClick={onSignOut}>
        Sign out
      </Button>
    </ProfileSection>
  )
}

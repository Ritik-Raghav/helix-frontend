import { KeyRound, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import styles from './AlternativeSignIn.module.css'

interface AlternativeSignInProps {
  onPasskey: () => void
  onOneTimeCode: () => void
}

export function AlternativeSignIn({ onPasskey, onOneTimeCode }: AlternativeSignInProps) {
  return (
    <div className={styles.group}>
      <Button variant="secondary" size="sm" fullWidth onClick={onPasskey} iconStart={<KeyRound size={16} strokeWidth={1.8} />}>
        Sign in with passkey
      </Button>
      <Button variant="secondary" size="sm" fullWidth onClick={onOneTimeCode} iconStart={<Mail size={16} strokeWidth={1.8} />}>
        Email me a one-time code
      </Button>
    </div>
  )
}

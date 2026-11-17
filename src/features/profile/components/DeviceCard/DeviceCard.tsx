import { useState } from 'react'
import { ArrowRight, BatteryMedium, LifeBuoy, RefreshCw, Watch } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Chip, type ChipTone } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { composeMessage, ringTrackingPath, ROUTES } from '@/config/routes'
import type { RemoteState } from '@/hooks/useRemote'
import { useNow } from '@/features/consultations/hooks/useNow'
import { disconnectRing } from '@/features/ring/api/ringApi'
import { timeAgo } from '@/features/ring/model/metrics'
import type { RingOverview } from '@/features/ring/model/types'
import { messageFor } from '../../model/errors'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './DeviceCard.module.css'

const STATE: Record<RingOverview['state'], { label: string; tone: ChipTone }> = {
  no_order: { label: 'No ring', tone: 'neutral' },
  on_its_way: { label: 'On its way', tone: 'pending' },
  not_connected: { label: 'Not connected', tone: 'pending' },
  connected: { label: 'Connected', tone: 'success' },
  disconnected: { label: 'Disconnected', tone: 'neutral' },
}

interface DeviceCardProps {
  ring: RemoteState<RingOverview>
  onChanged: (ring: RingOverview) => void
  onRetry: () => void
}

/** G47 connected devices: the HELIXA ring, its status, disconnect, reconnect (in the app) and replacement. */
export function DeviceCard({ ring, onChanged, onRetry }: DeviceCardProps) {
  const now = useNow(60_000)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const disconnect = async () => {
    setBusy(true)
    setError(null)
    try {
      onChanged(await disconnectRing())
      setConfirming(false)
    } catch (err) {
      setError(messageFor(err, "We couldn't disconnect the ring. Please try again."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProfileSection
      id="devices"
      icon={Watch}
      title="Connected devices"
      description="Your HELIXA Monitoring Ring connects through the HELIXA app on your phone."
    >
      {ring.status === 'loading' && <Skeleton height={88} radius="lg" />}
      {ring.status === 'error' && (
        <div className={shared.actions}>
          <Alert tone="error">{ring.message}</Alert>
          <Button variant="ghost" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
      {ring.status === 'ready' && (
        <div className={shared.panel}>
          <div className={styles.head}>
            <div className={styles.name}>
              <Watch size={20} strokeWidth={1.4} className={styles.icon} aria-hidden />
              <div>
                <p className={shared.rowTitle}>HELIXA Monitoring Ring</p>
                <p className={shared.fine}>
                  {[
                    ring.data.device?.model,
                    ring.data.order?.size ? `Size ${ring.data.order.size}` : null,
                    ring.data.connection?.lastSyncAt ? `Last sync ${timeAgo(ring.data.connection.lastSyncAt, now)}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Part of your package'}
                </p>
              </div>
            </div>
            <Chip tone={STATE[ring.data.state].tone} dot>
              {STATE[ring.data.state].label}
            </Chip>
          </div>

          {ring.data.device?.batteryPercent != null && ring.data.state === 'connected' && (
            <p className={styles.battery}>
              <BatteryMedium size={15} aria-hidden />
              {ring.data.device.charging ? 'Charging' : `Battery ${ring.data.device.batteryPercent}%`}
            </p>
          )}

          <div className={shared.actions}>
            {ring.data.state === 'no_order' && (
              <ButtonLink to={ROUTES.ring} size="sm" variant="secondary" iconEnd={<ArrowRight size={15} aria-hidden />}>
                About the ring
              </ButtonLink>
            )}
            {ring.data.state === 'on_its_way' && ring.data.order && (
              <ButtonLink
                to={ringTrackingPath(ring.data.order.id)}
                size="sm"
                variant="secondary"
                iconEnd={<ArrowRight size={15} aria-hidden />}
              >
                Track delivery
              </ButtonLink>
            )}
            {(ring.data.state === 'connected' || ring.data.state === 'not_connected' || ring.data.state === 'disconnected') && (
              <ButtonLink to={ROUTES.ring} size="sm" variant="secondary" iconEnd={<ArrowRight size={15} aria-hidden />}>
                {ring.data.state === 'connected' ? 'View ring data' : 'How to connect'}
              </ButtonLink>
            )}
            {ring.data.state === 'connected' && !confirming && (
              <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
                Disconnect
              </Button>
            )}
            {ring.data.state !== 'no_order' && (
              <ButtonLink
                to={composeMessage('GENERAL', 'Ring replacement or return')}
                size="sm"
                variant="ghost"
                iconStart={<LifeBuoy size={15} aria-hidden />}
              >
                Replace or return
              </ButtonLink>
            )}
          </div>

          {ring.data.state === 'disconnected' && (
            <p className={shared.text}>
              <RefreshCw size={13} aria-hidden className={styles.inline} /> To reconnect, open the HELIXA app and pair your ring
              again. Your history is kept.
            </p>
          )}

          <Collapse show={confirming}>
            <div className={styles.confirm} role="group" aria-labelledby="disconnect-question">
              <p id="disconnect-question" className={shared.panelTitle}>
                Disconnect your ring?
              </p>
              <p className={shared.text}>
                New data will stop reaching HELIXA and your care team. Everything recorded so far stays in your history. You
                can reconnect in the HELIXA app at any time.
              </p>
              <div className={shared.actions}>
                <Button variant="secondary" size="sm" loading={busy} onClick={() => void disconnect()}>
                  Yes, disconnect
                </Button>
                <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirming(false)}>
                  Keep connected
                </Button>
              </div>
            </div>
          </Collapse>
          <Collapse show={Boolean(error)}>
            <Alert tone="error">{error}</Alert>
          </Collapse>
        </div>
      )}
    </ProfileSection>
  )
}

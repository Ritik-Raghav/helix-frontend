import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Loader2, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { env } from '@/config/env'
import { toApiError } from '@/lib/api/errors'
import { transitions } from '@/lib/motion'
import {
  capturePayPalOrder,
  confirmMembership,
  getMembershipStatus,
  startMembership,
  startPayPalOrder,
  type CheckoutPayment,
  type CheckoutResult,
} from '../../api/checkoutApi'
import { describePaymentError } from '../../model/payPalErrors'
import { loadPayPalSdk } from '../../paypal/loadPayPalSdk'
import styles from './PayPalButtons.module.css'

interface PayPalButtonsProps {
  payment: CheckoutPayment
  onCompleted: (result: CheckoutResult) => void
}

type Phase = 'loading' | 'ready' | 'confirming' | 'unavailable'
type Message = { tone: 'error' | 'info'; text: string }

const BUTTON_HEIGHT = 46
/** PayPal reports ready through onInit; this only covers the rare case it never does. */
const REVEAL_FALLBACK_MS = 2500
const WATCH_EVERY_MS = 4000
const WATCH_FOR_MS = 15 * 60 * 1000

/** PayPal's own buttons (one payment, or a monthly subscription), with loading and confirming states in HELIXA's style. */
export function PayPalButtons({ payment, onCompleted }: PayPalButtonsProps) {
  const container = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>(env.paypalClientId ? 'loading' : 'unavailable')
  const [message, setMessage] = useState<Message | null>(null)
  const [attempt, setAttempt] = useState(0)
  const done = useRef(onCompleted)
  useEffect(() => {
    done.current = onCompleted
  }, [onCompleted])

  const { kind, product } = payment

  useEffect(() => {
    const clientId = env.paypalClientId
    const target = container.current
    if (!clientId || !target) return
    let cancelled = false
    let close: (() => Promise<void>) | null = null
    let reveal: ReturnType<typeof setTimeout> | undefined

    const fail = (error: unknown): never => {
      setMessage({ tone: 'error', text: describePaymentError(error) })
      throw error
    }

    let confirming = false
    let watcher: ReturnType<typeof setInterval> | undefined
    let watchedId: string | null = null

    const finish = async (confirm: () => Promise<CheckoutResult>) => {
      if (confirming) return
      confirming = true
      setPhase('confirming')
      setMessage(null)
      try {
        const result = await confirm()
        if (!cancelled) done.current(result)
      } catch (error) {
        confirming = false
        if (!cancelled) setPhase('ready')
        fail(error)
      }
    }

    const stopWatching = () => {
      clearInterval(watcher)
      watcher = undefined
    }

    // PayPal sometimes leaves its window blank after a card subscription and never calls onApprove,
    // so the membership is also confirmed by asking the server while the window is open.
    const confirmIfActive = async (subscriptionId: string) => {
      const { status } = await getMembershipStatus(subscriptionId)
      if (status === 'active') {
        stopWatching()
        await finish(() => confirmMembership(subscriptionId)).catch(() => undefined)
        return true
      }
      if (status === 'failed') stopWatching()
      return false
    }

    const watch = (subscriptionId: string) => {
      stopWatching()
      watchedId = subscriptionId
      const until = Date.now() + WATCH_FOR_MS
      watcher = setInterval(() => {
        if (cancelled || Date.now() > until) return stopWatching()
        confirmIfActive(subscriptionId).catch(() => undefined)
      }, WATCH_EVERY_MS)
    }

    const common = {
      style: {
        layout: 'vertical',
        color: 'black',
        shape: 'pill',
        height: BUTTON_HEIGHT,
        label: kind === 'membership' ? 'subscribe' : 'pay',
        tagline: false,
        disableMaxWidth: true,
      },
      onInit: () => {
        if (!cancelled) setPhase((current) => (current === 'loading' ? 'ready' : current))
      },
      onClick: () => setMessage(null),
      onCancel: async () => {
        stopWatching()
        const subscriptionId = watchedId
        if (subscriptionId && (await confirmIfActive(subscriptionId).catch(() => false))) return
        setMessage({ tone: 'info', text: "Payment cancelled. You haven't been charged." })
      },
      onError: () => {
        setPhase('ready')
        setMessage(
          (current) =>
            current ?? {
              tone: 'error',
              text: 'PayPal ran into a problem. Please try again.',
            },
        )
      },
    }

    const options =
      kind === 'membership'
        ? {
            ...common,
            createSubscription: async () => {
              const { subscriptionId } = await startMembership().catch(fail)
              watch(subscriptionId)
              return subscriptionId
            },
            onApprove: (data: { subscriptionID: string }) => {
              stopWatching()
              return finish(() => confirmMembership(data.subscriptionID)).catch(() => undefined)
            },
          }
        : {
            ...common,
            createOrder: () => startPayPalOrder().catch(fail),
            onApprove: (data: { orderID: string }, actions: { restart: () => Promise<void> }) =>
              finish(() => capturePayPalOrder(data.orderID)).catch((error: unknown) =>
                toApiError(error).code === 'PAYMENT_DECLINED' ? actions.restart() : undefined,
              ),
          }

    loadPayPalSdk({
      clientId,
      currency: product.currency,
      intent: kind === 'membership' ? 'subscription' : 'capture',
    })
      .then(async (paypal) => {
        if (cancelled) return
        const buttons = paypal.Buttons(options)
        close = () => buttons.close()
        await buttons.render(target)
        reveal = setTimeout(() => {
          if (!cancelled) setPhase((current) => (current === 'loading' ? 'ready' : current))
        }, REVEAL_FALLBACK_MS)
      })
      .catch(() => {
        if (!cancelled) setPhase('unavailable')
      })

    return () => {
      cancelled = true
      stopWatching()
      clearTimeout(reveal)
      close?.().catch(() => undefined)
      target.replaceChildren()
    }
  }, [kind, product.currency, attempt])

  const retry = () => {
    setPhase('loading')
    setMessage(null)
    setAttempt((n) => n + 1)
  }

  if (phase === 'unavailable') {
    return (
      <div className={styles.unavailable}>
        <Alert tone="error">
          PayPal couldn't be loaded. Please check your connection, or allow paypal.com if a blocker is on.
        </Alert>
        {env.paypalClientId && (
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <Collapse show={Boolean(message)}>{message && <Alert tone={message.tone}>{message.text}</Alert>}</Collapse>

      <div className={styles.area} aria-busy={phase !== 'ready'}>
        <div ref={container} className={styles.buttons} data-loading={phase === 'loading' || undefined} />

        <AnimatePresence>
          {phase === 'loading' && (
            <motion.div
              key="placeholder"
              className={styles.placeholder}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transitions.quick}
              aria-label="Loading PayPal"
            >
              <span className={styles.bar} />
              <span className={styles.bar} />
            </motion.div>
          )}
          {phase === 'confirming' && (
            <motion.div
              key="confirming"
              className={styles.confirming}
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transitions.quick}
            >
              <Loader2 size={22} strokeWidth={1.8} className={styles.spin} aria-hidden />
              <p className={styles.confirmingTitle}>
                {kind === 'membership' ? 'Confirming your membership' : 'Confirming your payment'}
              </p>
              <p className={styles.confirmingText}>Please keep this page open. It only takes a moment.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

import { motion } from 'motion/react'
import { ArrowRight, CircleCheck, Clock, ShieldCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp } from '@/lib/motion'
import type { Checkout, CheckoutResult } from '../../api/checkoutApi'
import { formatMoney } from '../../model/money'
import { PayPalButtons } from '../PayPalButtons/PayPalButtons'
import styles from './CheckoutPanel.module.css'

interface CheckoutPanelProps {
  checkout: Checkout
  /** Both diagnostics are set up, so the orders can be placed. */
  ready: boolean
  /** Places the orders without PayPal (payment off) or after it (Finish setup). */
  onSubmit: () => void
  onPaid: (result: CheckoutResult) => void
  submitting: boolean
  submitError: string | null
}

/** "Blood test, scan and monitoring ring" from the product's inclusions. */
function inclusionLine(items: string[]) {
  const words = items.map((item, index) => (index === 0 ? item : item.toLowerCase()))
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : (words[0] ?? '')
}

/** G11: the order total and the way to pay, beside the package on desktop. */
export function CheckoutPanel({ checkout, ready, onSubmit, onPaid, submitting, submitError }: CheckoutPanelProps) {
  const { payment } = checkout
  const product = payment?.product
  const price = product ? formatMoney(product.amountMinor, product.currency) : null
  const monthly = product?.interval === 'month'

  return (
    <motion.aside className={styles.panel} variants={fadeUp} aria-labelledby="panel-title">
      <header className={styles.head}>
        <h2 id="panel-title" className={styles.title}>
          Order summary
        </h2>
        {!payment ? (
          <Chip tone="gold" dot>
            Test mode
          </Chip>
        ) : payment.environment === 'sandbox' ? (
          <Chip tone="gold" dot>
            Sandbox
          </Chip>
        ) : null}
      </header>

      {product && price && (
        <div className={styles.lines}>
          <div className={styles.line}>
            <span className={styles.lineName}>
              {product.name}
              <span className={styles.lineMeta}>{monthly ? 'Monthly membership' : 'One payment'}</span>
            </span>
            <span className={styles.lineAmount}>{price}</span>
          </div>
          {product.inclusions.length > 0 && (
            <div className={styles.line}>
              <span className={styles.lineName}>{inclusionLine(product.inclusions)}</span>
              <span className={styles.lineIncluded}>Included</span>
            </div>
          )}
          <div className={styles.total}>
            <span className={styles.totalLabel}>{monthly ? 'Due today' : 'Total'}</span>
            <span className={styles.totalAmount}>{price}</span>
          </div>
          {monthly && <p className={styles.then}>Then {price} every month, billed through PayPal.</p>}
        </div>
      )}

      <Collapse show={Boolean(submitError)}>{submitError && <Alert tone="error">{submitError}</Alert>}</Collapse>

      {!payment && (
        <>
          <p className={styles.testNote}>
            Online payment isn't connected yet. Confirming places your orders without taking a payment.
          </p>
          <Button
            onClick={onSubmit}
            disabled={!ready}
            loading={submitting}
            loadingLabel="Placing your orders"
            iconEnd={<ArrowRight size={16} aria-hidden />}
            className={styles.wide}
          >
            Confirm and place orders
          </Button>
        </>
      )}

      {payment?.status === 'unpaid' &&
        (ready ? (
          <PayPalButtons payment={payment} onCompleted={onPaid} />
        ) : (
          <p className={styles.blocked}>Complete your blood test and ring details to pay.</p>
        ))}

      {payment?.status === 'processing' && (
        <div className={styles.state}>
          <Clock size={20} strokeWidth={1.7} className={styles.stateIconPending} aria-hidden />
          <p className={styles.stateTitle}>PayPal is processing your payment</p>
          <p className={styles.stateText}>We'll place your orders as soon as PayPal confirms it.</p>
        </div>
      )}

      {payment?.status === 'paid' && (
        <>
          <div className={styles.state}>
            <CircleCheck size={20} strokeWidth={1.7} className={styles.stateIconDone} aria-hidden />
            <p className={styles.stateTitle}>Payment received</p>
            <p className={styles.stateText}>
              Finish setting up to send your blood test to the laboratory and your ring order to the HELIXA team.
            </p>
          </div>
          <Button
            onClick={onSubmit}
            loading={submitting}
            loadingLabel="Placing your orders"
            iconEnd={<ArrowRight size={16} aria-hidden />}
            className={styles.wide}
          >
            Finish setup
          </Button>
        </>
      )}

      {payment && (
        <footer className={styles.foot}>
          <p className={styles.secure}>
            <ShieldCheck size={15} strokeWidth={1.7} aria-hidden />
            Payments are processed by PayPal. HELIXA never sees your card or bank details.
          </p>
          {payment.environment === 'sandbox' && (
            <p className={styles.sandbox}>
              Sandbox: pay with a PayPal sandbox test account. No real money is taken, and prices are for testing.
            </p>
          )}
        </footer>
      )}
    </motion.aside>
  )
}

import { motion } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import { CircleCheck, CircleX, Smartphone } from 'lucide-react'
import { PublicLayout } from '@/features/public/components/PublicLayout/PublicLayout'
import { usePublicSession } from '@/features/public/hooks/usePublicSession'
import { fadeUp, stagger } from '@/lib/motion'
import styles from './PaymentReturnPage.module.css'

/** Where PayPal sends the phone's browser after paying in the HELIXA app: the app confirms the payment by itself. */
export function PaymentReturnPage() {
  const session = usePublicSession()
  const [params] = useSearchParams()
  const approved = params.get('result') !== 'cancelled'
  const Icon = approved ? CircleCheck : CircleX

  return (
    <PublicLayout session={session}>
      <title>{approved ? 'Payment approved · HELIXA' : 'Payment cancelled · HELIXA'}</title>
      <motion.main className={styles.main} variants={stagger(0.08, 0.05)} initial="hidden" animate="visible">
        <motion.span className={styles.icon} data-tone={approved ? 'done' : 'cancelled'} variants={fadeUp} aria-hidden>
          <Icon size={28} strokeWidth={1.5} />
        </motion.span>
        <motion.h1 className={styles.title} variants={fadeUp}>
          {approved ? 'Payment approved' : 'Payment cancelled'}
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {approved
            ? 'Go back to the HELIXA app to finish. It confirms your payment and places your orders by itself.'
            : "You haven't been charged. Go back to the HELIXA app whenever you're ready to try again."}
        </motion.p>
        <motion.p className={styles.hint} variants={fadeUp}>
          <Smartphone size={15} strokeWidth={1.7} aria-hidden />
          You can close this browser tab.
        </motion.p>
      </motion.main>
    </PublicLayout>
  )
}

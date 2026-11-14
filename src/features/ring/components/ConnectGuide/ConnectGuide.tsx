import { motion } from 'motion/react'
import { Bluetooth, CircleHelp, Smartphone, Zap } from 'lucide-react'
import { DisclosureCard } from '@/components/ui/DisclosureCard/DisclosureCard'
import { fadeUp, stagger } from '@/lib/motion'
import styles from './ConnectGuide.module.css'

const STEPS = [
  { icon: Zap, title: 'Charge your ring', text: 'Place it on the charger for about an hour before first use.' },
  {
    icon: Smartphone,
    title: 'Open the HELIXA app',
    text: 'Sign in with the same email and password you use here. The app is how your ring talks to HELIXA.',
  },
  {
    icon: Bluetooth,
    title: 'Pair your ring',
    text: 'In the app, choose Monitoring ring → Connect, keep the ring near your phone and follow the prompts.',
  },
  {
    icon: CircleHelp,
    title: 'Wear it tonight',
    text: 'Your first night of sleep, heart rate and HRV appears here the next morning, after the app syncs.',
  },
]

const TROUBLESHOOTING = [
  ['The app can’t find my ring', 'Make sure Bluetooth is on, the ring is charged and close to your phone, and it isn’t connected to another phone.'],
  ['My data stopped updating', 'Open the HELIXA app: it syncs whenever it is open. The ring keeps a few days of data, so open the app at least every couple of days.'],
  ['Why can’t I connect it on this website?', 'Rings connect over Bluetooth to your phone, which a website can’t do reliably. Once synced from the app, everything appears here too.'],
] as const

/** G20 on the web: the ring pairs with the HELIXA app; this page explains how and what happens next. */
export function ConnectGuide({ reconnect }: { reconnect: boolean }) {
  return (
    <motion.div className={styles.guide} variants={stagger(0.06)}>
      <motion.ol className={styles.steps} variants={stagger(0.06)}>
        {STEPS.map((step, index) => {
          const Icon = step.icon
          return (
            <motion.li key={step.title} className={styles.step} variants={fadeUp}>
              <span className={styles.number}>{index + 1}</span>
              <span className={styles.body}>
                <span className={styles.title}>
                  <Icon size={15} strokeWidth={1.8} aria-hidden /> {step.title}
                </span>
                <span className={styles.text}>{step.text}</span>
              </span>
            </motion.li>
          )
        })}
      </motion.ol>
      {reconnect && (
        <p className={styles.reconnect}>
          Your ring was disconnected. Your history is kept; pair it again in the app to carry on.
        </p>
      )}
      <motion.div variants={fadeUp}>
        <DisclosureCard icon={CircleHelp} title="Troubleshooting" hint="If something isn’t working">
          <dl className={styles.faq}>
            {TROUBLESHOOTING.map(([question, answer]) => (
              <div key={question}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </DisclosureCard>
      </motion.div>
    </motion.div>
  )
}

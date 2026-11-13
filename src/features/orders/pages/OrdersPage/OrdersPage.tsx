import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Package, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { FilterTabs } from '@/features/results/components/FilterTabs/FilterTabs'
import { fadeUp, stagger } from '@/lib/motion'
import { OrderCard } from '../../components/OrderCard/OrderCard'
import { useOrders } from '../../hooks/useOrders'
import type { OrderFilter } from '../../model/types'
import styles from './OrdersPage.module.css'

const FILTERS: readonly { value: OrderFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
]

const EMPTY: Record<OrderFilter, string> = {
  active: 'Nothing in progress right now.',
  completed: 'Completed orders will appear here.',
  all: 'No orders yet.',
}

/** G15: every order and its live status. Tracking only: nothing to buy here. */
export function OrdersPage() {
  const { state, retry } = useOrders()
  const [filter, setFilter] = useState<OrderFilter>('active')

  const items = state.status === 'ready' ? state.data.items : []
  const visible = items.filter((order) => (filter === 'all' ? true : filter === 'completed' ? order.completed : !order.completed))
  // Orders that need the guest come first.
  const sorted = [...visible].sort((a, b) => Number(b.actionRequired) - Number(a.actionRequired))

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Orders · HELIXA</title>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.h1 className={styles.title} variants={fadeUp}>
          Orders
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          Track everything included in your HELIXA programme: your blood test, ring and, later, any medication. Nothing to
          buy here.
        </motion.p>
      </motion.header>

      {state.status === 'loading' && (
        <div className={styles.list} aria-busy="true" aria-label="Loading your orders">
          <Skeleton height="2.75rem" width="16rem" radius="pill" />
          <Skeleton height="13rem" radius="lg" />
          <Skeleton height="13rem" radius="lg" />
        </div>
      )}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && (
        <>
          {!state.data.lab.reachable && (
            <Reveal>
              <Alert tone="info">
                We couldn't check with the laboratory just now, so your blood test may be a step behind.
              </Alert>
            </Reveal>
          )}

          {items.length === 0 ? (
            <Card tone="ivory" className={styles.empty}>
              <Package size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
              <p className={styles.emptyTitle}>No orders yet</p>
              <p className={styles.emptyText}>
                Your blood test and monitoring ring appear here as soon as they are sent to the laboratory and the HELIXA team.
              </p>
            </Card>
          ) : (
            <motion.section className={styles.list} variants={stagger(0.06)} aria-label="Orders">
              <Reveal>
                <FilterTabs
                  options={FILTERS.map((option) => ({ ...option, count: state.data.counts[option.value] }))}
                  value={filter}
                  onChange={setFilter}
                  label="Filter orders"
                />
              </Reveal>
              <AnimatePresence mode="popLayout" initial={false}>
                {sorted.length > 0 ? (
                  <motion.ul key={filter} className={styles.cards} variants={stagger(0.06)} initial="hidden" animate="visible">
                    {sorted.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </motion.ul>
                ) : (
                  <motion.p key={`${filter}-empty`} className={styles.none} variants={fadeUp} initial="hidden" animate="visible">
                    {EMPTY[filter]}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </>
      )}
    </motion.div>
  )
}

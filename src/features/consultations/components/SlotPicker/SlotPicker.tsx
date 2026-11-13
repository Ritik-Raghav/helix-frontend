import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { dayParts, formatTime, partOfDay } from '../../model/format'
import type { SlotDay } from '../../model/types'
import styles from './SlotPicker.module.css'

interface SlotPickerProps {
  days: SlotDay[]
  value: string | null
  onChange: (startsAt: string) => void
}

const PARTS = ['Morning', 'Afternoon', 'Evening'] as const

/** Date strip plus the free times on the chosen day, grouped by part of day in the guest's time zone. */
export function SlotPicker({ days, value, onChange }: SlotPickerProps) {
  const initial = days.find((day) => day.slots.some((slot) => slot.startsAt === value))?.date ?? days[0]?.date
  const [selectedDate, setSelectedDate] = useState(initial)
  const day = days.find((d) => d.date === selectedDate) ?? days[0]

  const groups = useMemo(
    () =>
      PARTS.map((part) => ({ part, slots: day?.slots.filter((slot) => partOfDay(slot.startsAt) === part) ?? [] })).filter(
        (group) => group.slots.length > 0,
      ),
    [day],
  )

  if (!day) return null

  return (
    <div className={styles.picker}>
      <div className={styles.strip} role="group" aria-label="Choose a day">
        {days.map((d) => {
          const parts = dayParts(d.date)
          const selected = d.date === day.date
          return (
            <button
              key={d.date}
              type="button"
              className={cx(styles.day, selected && styles.daySelected)}
              aria-pressed={selected}
              aria-label={`${parts.long}, ${d.slots.length} ${d.slots.length === 1 ? 'time' : 'times'} free`}
              onClick={() => setSelectedDate(d.date)}
            >
              <span className={styles.weekday}>{parts.weekday}</span>
              <span className={styles.dayNumber}>{parts.day}</span>
              <span className={styles.month}>{parts.month}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={day.date}
          className={styles.times}
          variants={stagger(0.05)}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <motion.p className={styles.dayTitle} variants={fadeUp}>
            {dayParts(day.date).long}
          </motion.p>
          {groups.map((group) => (
            <motion.fieldset key={group.part} className={styles.group} variants={fadeUp}>
              <legend className={styles.groupLabel}>{group.part}</legend>
              <div className={styles.grid}>
                {group.slots.map((slot) => {
                  const selected = slot.startsAt === value
                  return (
                    <button
                      key={slot.startsAt}
                      type="button"
                      className={cx(styles.time, selected && styles.timeSelected)}
                      aria-pressed={selected}
                      onClick={() => onChange(slot.startsAt)}
                    >
                      {selected && <Check size={14} strokeWidth={2.2} className={styles.tick} aria-hidden />}
                      {formatTime(slot.startsAt)}
                    </button>
                  )
                })}
              </div>
            </motion.fieldset>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

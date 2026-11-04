import { Controller, type UseFormReturn } from 'react-hook-form'
import { Collapse } from '@/components/motion/Collapse'
import { ChoicePills } from '@/components/ui/ChoicePills/ChoicePills'
import { TextField } from '@/components/ui/TextField/TextField'
import {
  EARLIEST_VISIT_DAYS,
  isoDateFromToday,
  LONGEST_WINDOW_DAYS,
  type CollectionFormValues,
} from '../../model/collectionSchema'
import { TIME_SLOT_OPTIONS } from '../../model/content'
import styles from './VisitPreferences.module.css'

/** Home visits only: the window and time of day that suit the guest. */
export function VisitPreferences({ form }: { form: UseFormReturn<CollectionFormValues> }) {
  const {
    control,
    register,
    formState: { errors },
  } = form
  const earliest = isoDateFromToday(EARLIEST_VISIT_DAYS)
  const latest = isoDateFromToday(EARLIEST_VISIT_DAYS + 60)

  return (
    <div className={styles.section}>
      <div>
        <h3 className={styles.title}>Preferred visit window</h3>
        <p className={styles.hint}>
          Up to {LONGEST_WINDOW_DAYS} days, starting at least {EARLIEST_VISIT_DAYS} days from today. The laboratory
          confirms the exact appointment.
        </p>
      </div>
      <div className={styles.dates}>
        <TextField
          label="From"
          type="date"
          min={earliest}
          max={latest}
          error={errors.preferredFrom?.message}
          {...register('preferredFrom')}
        />
        <TextField
          label="To"
          type="date"
          min={earliest}
          max={latest}
          error={errors.preferredTo?.message}
          {...register('preferredTo')}
        />
      </div>

      <div className={styles.slots}>
        <p id="time-slot-label" className={styles.label}>
          Time of day
        </p>
        <Controller
          control={control}
          name="preferredTimeSlot"
          render={({ field }) => (
            <ChoicePills
              name={field.name}
              options={TIME_SLOT_OPTIONS}
              value={field.value}
              onChange={(value) => field.onChange(value)}
              labelledBy="time-slot-label"
              describedBy={errors.preferredTimeSlot ? 'time-slot-error' : undefined}
              invalid={Boolean(errors.preferredTimeSlot)}
            />
          )}
        />
        <Collapse show={Boolean(errors.preferredTimeSlot)}>
          <p id="time-slot-error" className={styles.error} role="alert">
            {errors.preferredTimeSlot?.message}
          </p>
        </Collapse>
      </div>
    </div>
  )
}

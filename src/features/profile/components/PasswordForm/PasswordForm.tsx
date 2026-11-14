import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { PasswordStrength } from '@/components/ui/PasswordStrength/PasswordStrength'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { toApiError } from '@/lib/api/errors'
import { changePassword } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import type { SignedInSession } from '../../model/types'
import shared from '../shared/settings.module.css'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Please enter your current password.'),
    newPassword: z
      .string()
      .min(10, 'Use at least 10 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/\d/, 'Include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: "The passwords don't match.",
  })

type Values = z.infer<typeof schema>

interface PasswordFormProps {
  onChanged: (sessions: SignedInSession[]) => void
  onClose: () => void
}

/** Change password: current password, new password with the strength meter, confirmation. Signs out other devices. */
export function PasswordForm({ onChanged, onClose }: PasswordFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  })
  const {
    control,
    register,
    setError,
    formState: { errors, isSubmitting },
  } = form

  const newPassword = useWatch({ control, name: 'newPassword' })

  const submit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      onChanged(await changePassword(values.currentPassword, values.newPassword))
      form.reset()
    } catch (err) {
      const error = toApiError(err)
      if (error.field === 'currentPassword' || error.field === 'newPassword') {
        setError(error.field, { message: error.message }, { shouldFocus: true })
      } else {
        setFormError(messageFor(err, "We couldn't change your password. Please try again."))
      }
    }
  })

  return (
    <form className={shared.panel} onSubmit={(event) => void submit(event)} noValidate>
      <p className={shared.panelTitle}>Change your password</p>
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <div className={shared.form}>
        <PasswordField
          label="New password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <PasswordStrength password={newPassword} />
      </div>
      <PasswordField
        label="Confirm new password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <p className={shared.fine}>For your security, you'll be signed out on every other device.</p>
      <Collapse show={Boolean(formError)}>
        <Alert tone="error">{formError}</Alert>
      </Collapse>
      <div className={shared.actions}>
        <Button type="submit" size="sm" loading={isSubmitting}>
          Change password
        </Button>
        <Button size="sm" variant="ghost" disabled={isSubmitting} onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

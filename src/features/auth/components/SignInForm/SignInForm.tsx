import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { ArrowRight, AtSign } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { PasswordField } from '@/components/ui/TextField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { ROUTES } from '@/config/routes'
import { signInSchema, type SignInValues } from '../../model/signInSchema'
import styles from './SignInForm.module.css'

interface SignInFormProps {
  onSubmit: (values: SignInValues) => Promise<void>
  /** Message from the server, e.g. invalid credentials. */
  serverError: string | null
  /** Called when the guest edits a field, so stale server errors disappear. */
  onEdit: () => void
}

export function SignInForm({ onSubmit, serverError, onEdit }: SignInFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  })

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="you@example.com"
        trailing={<AtSign size={16} strokeWidth={1.8} className={styles.fieldIcon} aria-hidden />}
        error={errors.email?.message}
        {...register('email', { onChange: onEdit })}
      />

      <PasswordField
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        labelAction={
          <Link to={ROUTES.forgotPassword} className={styles.forgot}>
            Forgot password?
          </Link>
        }
        error={errors.password?.message}
        {...register('password', { onChange: onEdit })}
      />

      <div className={styles.actions}>
        <Collapse show={Boolean(serverError)}>
          <Alert tone="error" className={styles.serverError}>
            {serverError}
          </Alert>
        </Collapse>

        <Button
          type="submit"
          fullWidth
          loading={isSubmitting}
          loadingLabel="Signing you in"
          iconEnd={<ArrowRight size={16} aria-hidden />}
        >
          Sign in
        </Button>
      </div>
    </form>
  )
}

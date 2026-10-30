import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { cx } from '@/lib/cx'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md'

interface StyleProps {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

function buttonClassName({ variant = 'primary', size = 'md', fullWidth }: StyleProps, className?: string) {
  return cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className)
}

interface ContentProps {
  iconStart?: ReactNode
  /** Trailing icon nudges forward on hover, e.g. an arrow. */
  iconEnd?: ReactNode
  children: ReactNode
}

function ButtonContent({ iconStart, iconEnd, children }: ContentProps) {
  return (
    <>
      {iconStart && <span className={styles.icon}>{iconStart}</span>}
      <span>{children}</span>
      {iconEnd && <span className={cx(styles.icon, styles.iconEnd)}>{iconEnd}</span>}
    </>
  )
}

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    StyleProps,
    ContentProps {
  loading?: boolean
  loadingLabel?: string
}

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  loadingLabel = 'Please wait',
  iconStart,
  iconEnd,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      {...rest}
    >
      <span className={styles.content}>
        <ButtonContent iconStart={iconStart} iconEnd={iconEnd}>
          {children}
        </ButtonContent>
      </span>
      {loading && (
        <span className={styles.loader} role="status">
          <LoaderCircle className={styles.spinner} size={18} aria-hidden />
          <span className="sr-only">{loadingLabel}</span>
        </span>
      )}
    </button>
  )
}

export interface ButtonLinkProps extends Omit<LinkProps, 'children'>, StyleProps, ContentProps {}

export function ButtonLink({ variant, size, fullWidth, iconStart, iconEnd, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClassName({ variant, size, fullWidth }, className)} {...rest}>
      <span className={styles.content}>
        <ButtonContent iconStart={iconStart} iconEnd={iconEnd}>
          {children}
        </ButtonContent>
      </span>
    </Link>
  )
}

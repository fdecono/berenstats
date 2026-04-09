import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx('btn', `btn--${variant}`, `btn--${size}`, { 'btn--full': fullWidth, 'btn--loading': loading }, className)}
        {...props}
      >
        {loading && (
          <span className="btn__spinner" aria-hidden="true" />
        )}
        <span className={clsx('btn__label', { 'btn__label--hidden': loading })}>
          {children}
        </span>
      </button>
    )
  },
)

Button.displayName = 'Button'

export default Button

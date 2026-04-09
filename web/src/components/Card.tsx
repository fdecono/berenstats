import { forwardRef } from 'react'
import type { HTMLAttributes } from 'react'
import { clsx } from 'clsx'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Elevate the card with a subtle border + shadow */
  elevated?: boolean
  /** Make the card interactive (hover / press states) */
  interactive?: boolean
  /** Remove padding */
  noPadding?: boolean
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ elevated = false, interactive = false, noPadding = false, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          'card',
          { 'card--elevated': elevated, 'card--interactive': interactive, 'card--no-padding': noPadding },
          className,
        )}
        {...props}
      >
        {children}
      </div>
    )
  },
)

Card.displayName = 'Card'

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={clsx('card__header', className)} {...props}>
    {children}
  </div>
))
CardHeader.displayName = 'CardHeader'

export interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {}

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={clsx('card__body', className)} {...props}>
    {children}
  </div>
))
CardBody.displayName = 'CardBody'

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={clsx('card__footer', className)} {...props}>
    {children}
  </div>
))
CardFooter.displayName = 'CardFooter'

export default Card

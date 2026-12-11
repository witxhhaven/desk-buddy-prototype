import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type ButtonVariant =
  | 'primary' // filled brand
  | 'secondary' // white with border
  | 'ghost' // text only
  | 'agent' // "✦ Ask Desk Buddy" outline brand
  | 'agent-busy' // "Buddy is on it…"
  | 'review' // amber "Ready to review"
  | 'success' // green "Completed"
  | 'link'
  | 'danger' // filled red, for confirming a delete

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300',
  secondary: 'bg-white text-ink-900 border border-line hover:bg-surface hover:border-ink-300',
  ghost: 'text-ink-700 hover:bg-surface',
  agent: 'bg-white text-brand-600 border border-brand-200 hover:bg-brand-50 hover:border-brand-300',
  'agent-busy': 'bg-brand-50 text-brand-700 border border-brand-50 hover:bg-brand-100',
  review: 'bg-amber-50 text-amber-800 border border-amber-50 hover:bg-amber-100',
  success: 'bg-green-600 text-white hover:bg-green-700',
  link: 'text-brand-600 hover:text-brand-700 hover:underline px-0',
  danger: 'bg-red-600 text-white hover:bg-red-700',
}

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-md',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: keyof typeof SIZES
  icon?: ReactNode
  iconRight?: ReactNode
}

export function Button({
  variant = 'secondary',
  size = 'sm',
  icon,
  iconRight,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
        'disabled:cursor-not-allowed disabled:opacity-50',
        SIZES[size],
        VARIANTS[variant],
        variant === 'link' && 'h-auto',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  )
}

export function IconButton({
  label,
  className,
  children,
  tone = 'neutral',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'neutral' | 'danger' | 'bordered' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors',
        'focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-40',
        tone === 'neutral' && 'text-ink-500 hover:bg-surface hover:text-ink-900',
        tone === 'danger' && 'text-red-600 hover:bg-red-50',
        tone === 'bordered' && 'border border-line bg-white text-ink-700 hover:border-ink-300 hover:bg-surface',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

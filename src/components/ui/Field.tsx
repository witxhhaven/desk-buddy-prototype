import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react"
import { cn } from '../../lib/utils'

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-ink-700">
      {children}
    </label>
  )
}

const base =
  'w-full rounded-lg border border-line bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none'

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(base, 'h-10', className)} {...rest} />
}

export function TextArea({
  className,
  maxLength,
  value,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  return (
    <div className="relative">
      <textarea className={cn(base, 'resize-none py-3 leading-relaxed', maxLength && 'pb-7', className)} maxLength={maxLength} value={value} {...rest} />
      {maxLength && (
        <span className="pointer-events-none absolute right-3 bottom-2 text-[11px] text-ink-400">
          {value.length} / {maxLength}
        </span>
      )}
    </div>
  )
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(base, 'h-10 pr-8', className)} {...rest}>
      {children}
    </select>
  )
}

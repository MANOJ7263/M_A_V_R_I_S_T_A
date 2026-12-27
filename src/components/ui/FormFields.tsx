import React, { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface BaseFieldProps {
  label?: string
  error?: string
  helperText?: string
  containerClassName?: string
}

const fieldBaseClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 disabled:opacity-50 dark:border-slate-700 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500'

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & BaseFieldProps>(
  ({ label, error, helperText, containerClassName, className, id, ...props }, ref) => (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(fieldBaseClass, error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20', className)}
        {...props}
      />
      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  )
)
Input.displayName = 'Input'

export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & BaseFieldProps & { options: { label: string; value: string }[] }
>(({ label, error, helperText, containerClassName, className, id, options, ...props }, ref) => (
  <div className={cn('space-y-1.5', containerClassName)}>
    {label && (
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        {label}
      </label>
    )}
    <select
      ref={ref}
      id={id}
      className={cn(fieldBaseClass, error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20', className)}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error ? (
      <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
    ) : helperText ? (
      <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
    ) : null}
  </div>
))
Select.displayName = 'Select'

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & BaseFieldProps>(
  ({ label, error, helperText, containerClassName, className, id, ...props }, ref) => (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={cn(fieldBaseClass, error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20', className)}
        {...props}
      />
      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  )
)
Textarea.displayName = 'Textarea'

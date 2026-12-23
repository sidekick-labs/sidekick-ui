import * as React from 'react'
import { cn } from '@/lib/utils'

export type FormLabelProps = React.LabelHTMLAttributes<HTMLLabelElement>

const FormLabel = React.forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ className, htmlFor, ...props }, ref) => {
    return (
      <label
        ref={ref}
        htmlFor={htmlFor}
        className={cn(
          'text-[11px] uppercase tracking-wider font-medium text-[var(--color-text-muted)] mb-2 block',
          className,
        )}
        {...props}
      />
    )
  },
)
FormLabel.displayName = 'FormLabel'

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string
  /** Icon component rendered inside the input (left side). Automatically applies left padding. */
  icon?: React.ElementType<{ className?: string }>
}

const baseInputStyles =
  'w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] text-[var(--color-text)] text-sm focus:border-[var(--color-primary-text)] focus:outline-none transition-colors'

const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ className, error, icon: Icon, ...props }, ref) => {
    if (Icon) {
      return (
        <div className="relative">
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
          <input
            ref={ref}
            aria-invalid={error ? true : undefined}
            className={cn(
              baseInputStyles,
              'pl-8',
              error && 'border-[var(--color-danger)]',
              className,
            )}
            {...props}
          />
        </div>
      )
    }
    return (
      <input
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={cn(baseInputStyles, error && 'border-[var(--color-danger)]', className)}
        {...props}
      />
    )
  },
)
FormInput.displayName = 'FormInput'

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string
  options: Array<{ label: string; value: string }>
  placeholder?: string
}

const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ className, error, options, placeholder, ...props }, ref) => {
    return (
      <select
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={cn(baseInputStyles, error && 'border-[var(--color-danger)]', className)}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    )
  },
)
FormSelect.displayName = 'FormSelect'

export interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
}

const FormTextarea = React.forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={cn(
          baseInputStyles,
          'min-h-[80px] resize-y',
          error && 'border-[var(--color-danger)]',
          className,
        )}
        {...props}
      />
    )
  },
)
FormTextarea.displayName = 'FormTextarea'

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  error?: string
  /**
   * Associates the label and error message with the input control.
   *
   * When provided, `inputId` is used as the control's `id`, the label's
   * `htmlFor`, and the base for the error element's `id` (`{inputId}-error`).
   *
   * When omitted, FormField resolves the id automatically: it uses the single
   * child element's own `id` prop if present, otherwise it generates a stable
   * id with `React.useId()`. The resolved id is injected into the child control
   * automatically — you do not need to wire `aria-describedby` or `aria-invalid`
   * by hand; FormField adds them when `error` is set. If you do supply them on
   * the child, your values are preserved and merged.
   */
  inputId?: string
  children: React.ReactNode
}

const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, label, error, inputId, children, ...props }, ref) => {
    // useId must be called unconditionally (Rules of Hooks).
    // The generated id is only used when neither inputId nor the child's own id
    // is available.
    const generatedId = React.useId()

    // Resolve the effective field id:
    //   1. explicit inputId prop
    //   2. the single child element's own id prop (if any)
    //   3. the generated id
    let resolvedId: string = generatedId
    if (inputId) {
      resolvedId = inputId
    } else {
      const onlyChild =
        React.Children.count(children) === 1 ? React.Children.toArray(children)[0] : null // eslint-disable-line @eslint-react/no-children-count, @eslint-react/no-children-to-array
      if (React.isValidElement(onlyChild)) {
        const childWithProps = onlyChild as React.ReactElement<Record<string, unknown>>
        if (typeof childWithProps.props.id === 'string' && childWithProps.props.id) {
          resolvedId = childWithProps.props.id
        }
      }
    }

    const errorId = error ? `${resolvedId}-error` : undefined

    // Enhance a single child element with the resolved id, aria-describedby,
    // and aria-invalid when an error is present. Leave multiple children,
    // fragment children, and non-element children untouched so that custom
    // compositions still work.
    let enhancedChildren: React.ReactNode = children
    const childArray = React.Children.toArray(children) // eslint-disable-line @eslint-react/no-children-to-array
    if (childArray.length === 1 && React.isValidElement(childArray[0])) {
      const child = childArray[0] as React.ReactElement<Record<string, unknown>>
      const childProps: Record<string, unknown> = {}

      // Inject id only if the child doesn't already have one
      if (!child.props.id) {
        childProps.id = resolvedId
      }

      if (error && errorId) {
        // Merge aria-describedby (space-separated, no duplicates)
        const existing =
          typeof child.props['aria-describedby'] === 'string' ? child.props['aria-describedby'] : ''
        const parts = existing ? existing.split(/\s+/) : []
        if (!parts.includes(errorId)) {
          parts.push(errorId)
        }
        childProps['aria-describedby'] = parts.join(' ')

        // Set aria-invalid only if the child doesn't already set it
        if (!('aria-invalid' in child.props)) {
          childProps['aria-invalid'] = true
        }
      }

      enhancedChildren = React.cloneElement(child, childProps) // eslint-disable-line @eslint-react/no-clone-element
    }

    return (
      <div ref={ref} className={cn(className)} {...props}>
        {label && <FormLabel htmlFor={resolvedId}>{label}</FormLabel>}
        {enhancedChildren}
        {error && (
          <p id={errorId} className="text-xs text-[var(--color-danger-text)] mt-1" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  },
)
FormField.displayName = 'FormField'

export { FormLabel, FormInput, FormSelect, FormTextarea, FormField }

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

/** Native element types that accept id/aria props and act as form controls. */
const FORM_CONTROL_TAGS = new Set(['input', 'select', 'textarea'])

/**
 * Returns true if the element type is eligible for auto-linking.
 * React components (non-string types) are assumed to forward props to their
 * inner control. For native DOM elements, only the core form control tags
 * are enhanced — wrapper elements like `<div>` are left untouched so that
 * their inner controls are not accidentally labelled via the wrapper.
 */
function isEnhanceable(type: string | React.JSXElementConstructor<unknown>): boolean {
  if (typeof type === 'string') {
    return FORM_CONTROL_TAGS.has(type)
  }
  return true // React component: assumed to forward id/aria props
}

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  error?: string
  /**
   * Associates the label and error message with the input control.
   *
   * When provided, `inputId` is used as the base for `FormLabel htmlFor` and
   * for the error element's `id` (`{inputId}-error`).
   *
   * When omitted, FormField resolves the id automatically: it uses the single
   * child element's own `id` prop if present, otherwise it generates a stable
   * id with `React.useId()`. The resolved id is then used for label association
   * and the error element.
   *
   * When `children` is exactly one valid React element, `FormField` clones it
   * and injects accessibility attributes automatically. The child must forward
   * unknown props to its inner control (e.g. via `{...props}` spread); React
   * component children that render their own children without forwarding `id`
   * and the aria props will not be linked correctly.
   *
   * - `id` is injected when the child has none and either no `inputId` is set,
   *   the child is a native form control tag (`input`, `select`, `textarea`),
   *   or the child accepts no JSX children of its own (leaf component).
   *   Component wrappers that carry their own subtree (e.g. a custom
   *   `<InputGroup>` with a child `<input id="email"/>`) are left untouched
   *   because the inner control already carries the correct id.
   * - When `error` is set, `aria-describedby` is merged with any existing
   *   value (space-separated, no duplicates).
   * - When `error` is set, `aria-invalid={true}` is added unless the child
   *   already declares `aria-invalid`.
   *
   * Native wrapper elements (`<div>`, etc.) and React Fragments are skipped;
   * they cannot reliably forward aria props to the control inside.
   *
   * Multiple children are left untouched. Existing manual wiring is preserved
   * and merged — consumers that already pass `aria-describedby` by hand do not
   * need to change.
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

    // Collect valid, non-Fragment React elements, skipping null/false/undefined.
    // Using forEach so that both passes (id resolution and cloning) see exactly
    // the same set of elements regardless of null/false siblings.
    const validElements: React.ReactElement[] = []
    // eslint-disable-next-line @eslint-react/no-children-for-each
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child) && child.type !== React.Fragment) {
        validElements.push(child as React.ReactElement<Record<string, unknown>>)
      }
    })
    const soleElement =
      validElements.length === 1
        ? (validElements[0] as React.ReactElement<Record<string, unknown>>)
        : null

    // Resolve the effective field id:
    //   1. explicit inputId prop
    //   2. the sole enhanceable child element's own id prop (if any)
    //   3. the generated id
    let resolvedId: string = generatedId
    if (inputId) {
      resolvedId = inputId
    } else if (soleElement && isEnhanceable(soleElement.type)) {
      if (typeof soleElement.props.id === 'string' && soleElement.props.id) {
        resolvedId = soleElement.props.id
      }
    }

    const errorId = error ? `${resolvedId}-error` : undefined

    // Build the props to inject into the sole child. Only inject when the
    // child is enhanceable (a form control or a component, not a wrapper div).
    const injectProps: Record<string, unknown> = {}
    if (soleElement && isEnhanceable(soleElement.type)) {
      // Inject the resolved id only when:
      //   - the child has no id of its own, AND
      //   - at least one of:
      //       a) no explicit inputId (auto-id; always safe to inject),
      //       b) the child is a native form control (string tag; injection goes
      //          directly to the right element), OR
      //       c) the component has no JSX children of its own (leaf component,
      //          e.g. <FormInput />) — it forwards id via ...props spread.
      //
      // This prevents injecting id onto a component wrapper that renders its
      // own subtree, e.g. <InputGroup><input id="email"/></InputGroup> when
      // inputId is set: the wrapper's rendered div would receive the duplicate id
      // rather than the inner control.  The inner control already carries the
      // right id explicitly, so the label resolves correctly without injection.
      if (
        !soleElement.props.id &&
        (!inputId || typeof soleElement.type === 'string' || soleElement.props.children == null)
      ) {
        injectProps.id = resolvedId
      }

      if (error && errorId) {
        // Merge aria-describedby (space-separated, no duplicates)
        const existing =
          typeof soleElement.props['aria-describedby'] === 'string'
            ? soleElement.props['aria-describedby']
            : ''
        const parts = existing ? existing.split(/\s+/) : []
        if (!parts.includes(errorId)) {
          parts.push(errorId)
        }
        injectProps['aria-describedby'] = parts.join(' ')

        // Set aria-invalid only if the child doesn't already declare it.
        // Use === undefined rather than 'in' so a child that explicitly passes
        // aria-invalid={undefined} is treated the same as one that omits it.
        if (soleElement.props['aria-invalid'] === undefined) {
          injectProps['aria-invalid'] = true
        }
      }
    }

    const hasInjection = soleElement !== null && Object.keys(injectProps).length > 0

    // Always clone via Children.map so the output shape stays stable across
    // renders, preventing React from remounting the control when a conditional
    // sibling (e.g. {flag && <p>…</p>}) toggles between null and a real node.
    // eslint-disable-next-line @eslint-react/no-children-map
    const enhancedChildren = React.Children.map(children, (child) => {
      if (hasInjection && child === soleElement) {
        // soleElement is non-null here because hasInjection is true only when
        // soleElement is non-null.
        // eslint-disable-next-line @eslint-react/no-clone-element
        return React.cloneElement(
          soleElement as React.ReactElement<Record<string, unknown>>,
          injectProps,
        )
      }
      return child
    })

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

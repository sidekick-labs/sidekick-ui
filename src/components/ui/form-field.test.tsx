import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, cleanup, within, getByLabelText, act } from '@testing-library/react'
import { createRef, useState } from 'react'
import { FormField, FormInput, FormSelect, FormTextarea, FormLabel } from './form-field'

afterEach(cleanup)

describe('FormLabel', () => {
  it('renders label text', () => {
    const { container } = render(<FormLabel>Email</FormLabel>)
    expect(within(container).getByText('Email')).toBeInTheDocument()
  })

  it('applies uppercase tracking styles', () => {
    const { container } = render(<FormLabel>Email</FormLabel>)
    const el = within(container).getByText('Email')
    expect(el.className).toContain('uppercase')
    expect(el.className).toContain('tracking-wider')
  })

  it('forwards ref', () => {
    const ref = createRef<HTMLLabelElement>()
    render(<FormLabel ref={ref}>Label</FormLabel>)
    expect(ref.current).toBeInstanceOf(HTMLLabelElement)
  })

  it('merges custom className', () => {
    const { container } = render(<FormLabel className="custom-class">Label</FormLabel>)
    expect(within(container).getByText('Label')).toHaveClass('custom-class')
  })

  it('passes htmlFor to the label element', () => {
    const { container } = render(<FormLabel htmlFor="email-input">Email</FormLabel>)
    expect(container.querySelector('label')!.getAttribute('for')).toBe('email-input')
  })
})

describe('FormInput', () => {
  it('renders an input element', () => {
    const { container } = render(<FormInput />)
    expect(container.querySelector('input')).toBeInTheDocument()
  })

  it('applies default styling', () => {
    const { container } = render(<FormInput />)
    const input = container.querySelector('input')!
    expect(input.className).toContain('w-full')
    expect(input.className).toContain('px-3')
  })

  it('does not wrap in a div without an icon', () => {
    const { container } = render(<FormInput />)
    expect(container.firstChild).toBeInstanceOf(HTMLInputElement)
  })

  it('wraps in a relative div when icon is provided', () => {
    const SearchIcon = ({ className }: { className?: string }) => (
      <svg data-testid="icon" className={className} />
    )
    const { container } = render(<FormInput icon={SearchIcon} />)
    expect(container.firstChild).not.toBeInstanceOf(HTMLInputElement)
    expect((container.firstChild as HTMLElement).className).toContain('relative')
  })

  it('applies icon padding when icon is provided', () => {
    const SearchIcon = ({ className }: { className?: string }) => (
      <svg data-testid="icon" className={className} />
    )
    const { container } = render(<FormInput icon={SearchIcon} />)
    const input = container.querySelector('input')!
    expect(input.className).toContain('pl-8')
  })

  it('renders icon when provided', () => {
    const SearchIcon = ({ className }: { className?: string }) => (
      <svg data-testid="search-icon" className={className} />
    )
    const { getByTestId } = render(<FormInput icon={SearchIcon} />)
    expect(getByTestId('search-icon')).toBeInTheDocument()
  })

  it('applies error styling', () => {
    const { container } = render(<FormInput error="Required" />)
    const input = container.querySelector('input')!
    expect(input.className).toContain('border-[var(--color-danger)]')
  })

  it('sets aria-invalid when error is present', () => {
    const { container } = render(<FormInput error="Required" />)
    expect(container.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('does not set aria-invalid when no error', () => {
    const { container } = render(<FormInput />)
    expect(container.querySelector('input')!.hasAttribute('aria-invalid')).toBe(false)
  })

  it('sets aria-invalid on input with icon when error is present', () => {
    const Icon = ({ className }: { className?: string }) => <svg className={className} />
    const { container } = render(<FormInput icon={Icon} error="Required" />)
    expect(container.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('forwards ref', () => {
    const ref = createRef<HTMLInputElement>()
    render(<FormInput ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })

  it('merges custom className', () => {
    const { container } = render(<FormInput className="custom-class" />)
    expect(container.querySelector('input')).toHaveClass('custom-class')
  })
})

describe('FormSelect', () => {
  const options = [
    { label: 'Option A', value: 'a' },
    { label: 'Option B', value: 'b' },
  ]

  it('renders a select with options', () => {
    const { container } = render(<FormSelect options={options} />)
    const select = container.querySelector('select')!
    expect(select).toBeInTheDocument()
    expect(within(select).getByText('Option A')).toBeInTheDocument()
    expect(within(select).getByText('Option B')).toBeInTheDocument()
  })

  it('renders placeholder option as disabled', () => {
    const { container } = render(<FormSelect options={options} placeholder="Choose..." />)
    const placeholder = within(container.querySelector('select')!).getByText('Choose...')
    expect(placeholder).toBeInTheDocument()
    expect((placeholder as HTMLOptionElement).disabled).toBe(true)
  })

  it('applies error styling', () => {
    const { container } = render(<FormSelect options={options} error="Required" />)
    const select = container.querySelector('select')!
    expect(select.className).toContain('border-[var(--color-danger)]')
  })

  it('sets aria-invalid when error is present', () => {
    const { container } = render(<FormSelect options={options} error="Required" />)
    expect(container.querySelector('select')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('does not set aria-invalid when no error', () => {
    const { container } = render(<FormSelect options={options} />)
    expect(container.querySelector('select')!.hasAttribute('aria-invalid')).toBe(false)
  })

  it('forwards ref', () => {
    const ref = createRef<HTMLSelectElement>()
    render(<FormSelect ref={ref} options={options} />)
    expect(ref.current).toBeInstanceOf(HTMLSelectElement)
  })

  it('merges custom className', () => {
    const { container } = render(<FormSelect className="custom-class" options={options} />)
    expect(container.querySelector('select')).toHaveClass('custom-class')
  })
})

describe('FormTextarea', () => {
  it('renders a textarea element', () => {
    const { container } = render(<FormTextarea />)
    expect(container.querySelector('textarea')).toBeInTheDocument()
  })

  it('applies min-height and resize styles', () => {
    const { container } = render(<FormTextarea />)
    const textarea = container.querySelector('textarea')!
    expect(textarea.className).toContain('min-h-[80px]')
    expect(textarea.className).toContain('resize-y')
  })

  it('applies error styling', () => {
    const { container } = render(<FormTextarea error="Required" />)
    const textarea = container.querySelector('textarea')!
    expect(textarea.className).toContain('border-[var(--color-danger)]')
  })

  it('sets aria-invalid when error is present', () => {
    const { container } = render(<FormTextarea error="Required" />)
    expect(container.querySelector('textarea')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('does not set aria-invalid when no error', () => {
    const { container } = render(<FormTextarea />)
    expect(container.querySelector('textarea')!.hasAttribute('aria-invalid')).toBe(false)
  })

  it('forwards ref', () => {
    const ref = createRef<HTMLTextAreaElement>()
    render(<FormTextarea ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement)
  })

  it('merges custom className', () => {
    const { container } = render(<FormTextarea className="custom-class" />)
    expect(container.querySelector('textarea')).toHaveClass('custom-class')
  })
})

describe('FormField', () => {
  it('renders children', () => {
    const { container } = render(
      <FormField>
        <input />
      </FormField>,
    )
    expect(container.querySelector('input')).toBeInTheDocument()
  })

  it('renders label when provided', () => {
    const { container } = render(
      <FormField label="Email">
        <input />
      </FormField>,
    )
    expect(within(container).getByText('Email')).toBeInTheDocument()
  })

  it('associates label with input via inputId', () => {
    const { container } = render(
      <FormField label="Email" inputId="email-field">
        <input id="email-field" />
      </FormField>,
    )
    const label = container.querySelector('label')!
    expect(label.getAttribute('for')).toBe('email-field')
  })

  it('renders error message with alert role', () => {
    const { container } = render(
      <FormField error="This field is required">
        <input />
      </FormField>,
    )
    const error = within(container).getByText('This field is required')
    expect(error).toBeInTheDocument()
    expect(error.getAttribute('role')).toBe('alert')
  })

  it('generates error element ID from inputId', () => {
    const { container } = render(
      <FormField label="Email" inputId="email-field" error="Required">
        <input id="email-field" />
      </FormField>,
    )
    const errorEl = within(container).getByRole('alert')
    expect(errorEl.getAttribute('id')).toBe('email-field-error')
  })

  it('always has an error element ID (uses generated id when inputId is omitted)', () => {
    const { container } = render(
      <FormField error="Required">
        <input />
      </FormField>,
    )
    const errorEl = within(container).getByRole('alert')
    expect(errorEl.hasAttribute('id')).toBe(true)
    expect(errorEl.getAttribute('id')).toMatch(/-error$/)
  })

  it('forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <FormField ref={ref}>
        <input />
      </FormField>,
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it('merges custom className', () => {
    const { container } = render(
      <FormField className="custom-class">
        <input />
      </FormField>,
    )
    expect(container.firstChild).toHaveClass('custom-class')
  })

  // --- auto-linking behaviour ---

  it('auto-links error via aria-describedby without manual wiring', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <input id="email" />
      </FormField>,
    )
    const input = container.querySelector('input')!
    expect(input.getAttribute('aria-describedby')).toBe('email-error')
  })

  it('merges aria-describedby with an existing value on the child', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <input id="email" aria-describedby="email-hint" />
      </FormField>,
    )
    const input = container.querySelector('input')!
    const described = input.getAttribute('aria-describedby')!.split(' ')
    expect(described).toContain('email-hint')
    expect(described).toContain('email-error')
  })

  it('does not duplicate error id in aria-describedby if already present', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <input id="email" aria-describedby="email-error" />
      </FormField>,
    )
    const input = container.querySelector('input')!
    const parts = input.getAttribute('aria-describedby')!.split(' ')
    expect(parts.filter((p) => p === 'email-error')).toHaveLength(1)
  })

  it('sets aria-invalid on the child when error is set', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <input id="email" />
      </FormField>,
    )
    expect(container.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('respects an existing child aria-invalid value', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <input id="email" aria-invalid="false" />
      </FormField>,
    )
    // Child explicitly set aria-invalid="false"; FormField must not override it
    expect(container.querySelector('input')!.getAttribute('aria-invalid')).toBe('false')
  })

  it('respects an existing child id and does not replace it (auto-id only)', () => {
    // When inputId is absent and child has own id, child id is used for the label
    const { container } = render(
      <FormField label="Name">
        <input id="my-custom-id" />
      </FormField>,
    )
    expect(container.querySelector('input')!.getAttribute('id')).toBe('my-custom-id')
    // Label should point at the child's own id
    expect(container.querySelector('label')!.getAttribute('for')).toBe('my-custom-id')
  })

  it('associates label via getByLabelText when inputId is omitted', () => {
    const { container } = render(
      <FormField label="Username">
        <input type="text" />
      </FormField>,
    )
    // getByLabelText works only if the label's htmlFor matches the input's id
    const input = getByLabelText(container, 'Username')
    expect(input).toBeInTheDocument()
    expect(input.tagName).toBe('INPUT')
  })

  it('associates label via getByLabelText when child provides its own id', () => {
    const { container } = render(
      <FormField label="Username">
        <input id="username-field" type="text" />
      </FormField>,
    )
    const input = getByLabelText(container, 'Username')
    expect(input).toBeInTheDocument()
    expect(input.getAttribute('id')).toBe('username-field')
  })

  it('leaves multiple children untouched and falls back to inputId for label', () => {
    const { container } = render(
      <FormField label="Range" inputId="range-min" error="Required">
        <input id="range-min" />
        <input id="range-max" />
      </FormField>,
    )
    // Multiple children: neither gets aria-describedby injected automatically
    const inputs = container.querySelectorAll('input')
    expect(inputs[0].hasAttribute('aria-describedby')).toBe(false)
    expect(inputs[1].hasAttribute('aria-describedby')).toBe(false)
    // But label still links to inputId
    expect(container.querySelector('label')!.getAttribute('for')).toBe('range-min')
  })

  it('does not add aria-describedby when there is no error', () => {
    const { container } = render(
      <FormField inputId="email">
        <input id="email" />
      </FormField>,
    )
    expect(container.querySelector('input')!.hasAttribute('aria-describedby')).toBe(false)
  })

  it('injects id into child when inputId is absent and child has no id', () => {
    const { container } = render(
      <FormField label="Name">
        <input />
      </FormField>,
    )
    // id is injected and label points to it
    const input = container.querySelector('input')!
    expect(input.hasAttribute('id')).toBe(true)
    expect(container.querySelector('label')!.getAttribute('for')).toBe(input.getAttribute('id'))
  })

  it('injects id via inputId when child (FormInput icon variant) has no id', () => {
    // When inputId is set and the child has no id, the resolved id is injected.
    // FormInput with an icon variant is a React component (enhanceable); it
    // receives the injected id on its props and passes it to the inner <input>
    // via ...props spread.
    const { container } = render(
      <FormField inputId="search" label="Search" error="Required">
        <FormInput error="Required" icon={({ className }) => <svg className={className} />} />
      </FormField>,
    )
    // The inner <input> must have the resolved id
    expect(container.querySelector('input')!.getAttribute('id')).toBe('search')
    // aria-describedby is linked
    expect(container.querySelector('input')!.getAttribute('aria-describedby')).toBe('search-error')
    // Label association works
    const input = getByLabelText(container, 'Search')
    expect(input).toBeInTheDocument()
  })

  it('does not inject id onto a component wrapper that owns its own subtree (custom wrapper + inputId)', () => {
    // When inputId is set and the child is a React component that renders its
    // own children (e.g. <InputGroup><input id="email"/></InputGroup>), FormField
    // must NOT inject the resolved id onto the wrapper — the wrapper's rendered
    // div would receive the duplicate id while the label resolves to the inner
    // input (which already has the correct id from its own prop).
    function InputGroup({
      children,
      ...rest
    }: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
      return <div {...rest}>{children}</div>
    }
    const { container } = render(
      <FormField label="Email" inputId="email">
        <InputGroup>
          <input id="email" />
        </InputGroup>
      </FormField>,
    )
    // The wrapper div must NOT receive the form-field id
    const wrapperDiv = container.querySelector('input')!.parentElement as HTMLDivElement
    expect(wrapperDiv.tagName).toBe('DIV')
    expect(wrapperDiv.getAttribute('id')).not.toBe('email')
    // The label still resolves to the inner input via inputId
    const input = getByLabelText(container, 'Email')
    expect(input).toBeInTheDocument()
    expect(input.tagName).toBe('INPUT')
  })

  it('does not enhance a native wrapper div (only form control tags and components)', () => {
    const { container } = render(
      <FormField inputId="email" error="Required">
        <div>
          <input id="email" />
        </div>
      </FormField>,
    )
    // The wrapper div must NOT receive the form-field id or aria attributes.
    // The inner input's parentElement is the wrapper div.
    const wrapperDiv = container.querySelector('input')!.parentElement as HTMLDivElement
    expect(wrapperDiv.hasAttribute('aria-describedby')).toBe(false)
    expect(wrapperDiv.getAttribute('id')).not.toBe('email')
    expect(wrapperDiv.tagName).toBe('DIV')
  })

  it('does not enhance fragment children', () => {
    // Fragments pass isValidElement; they must be excluded from enhancement.
    // A fragment wrapping the sole input means soleElement is null (the fragment
    // is filtered out, leaving 0 enhanceable elements). The input inside renders
    // unchanged.
    //
    // We also spy on console.error so the test would catch a React warning that
    // would fire if FormField tried to cloneElement with invalid props on a Fragment.
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { container } = render(
      <FormField inputId="email" error="Required">
        <>
          <input id="email" />
        </>
      </FormField>,
    )
    expect(container.querySelector('input')).toBeInTheDocument()
    // The input must not have been given aria-describedby by FormField
    // (the fragment wrapper is left untouched, so no enhancement reaches the input).
    expect(container.querySelector('input')!.hasAttribute('aria-describedby')).toBe(false)
    // No React warnings should have been emitted — if the Fragment guard were
    // removed, cloneElement on a Fragment would fire a React invariant error.
    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('false/null siblings do not break label association (single real child)', () => {
    const { container } = render(
      <FormField label="Name" error="Required">
        <input id="name" />
        {false}
        {null}
      </FormField>,
    )
    // Despite false/null siblings, the input is the sole enhanceable child
    const input = container.querySelector('input')!
    expect(input.getAttribute('aria-describedby')).toMatch(/-error$/)
    // Label should point at the input's id
    expect(container.querySelector('label')!.getAttribute('for')).toBe('name')
  })

  it('conditional sibling does not remount the input when it toggles', () => {
    function Wrapper() {
      const [showHint, setShowHint] = useState(false)
      return (
        <>
          <FormField inputId="bio" error="Required">
            <textarea id="bio" />
            {showHint && <p>Hint</p>}
          </FormField>
          <button onClick={() => setShowHint(true)}>show</button>
        </>
      )
    }
    const { container } = render(<Wrapper />)
    const textarea = container.querySelector('textarea')!
    // Capture the DOM node identity
    const nodeBefore = textarea

    act(() => {
      container.querySelector('button')!.click()
    })

    const nodeAfter = container.querySelector('textarea')!
    // Same DOM node — no remount
    expect(nodeAfter).toBe(nodeBefore)
  })

  it('FormInput icon variant: aria-describedby and aria-invalid reach the inner input via FormField', () => {
    const { container } = render(
      <FormField inputId="search" error="Required">
        <FormInput
          id="search"
          error="Required"
          icon={({ className }) => <svg className={className} />}
        />
      </FormField>,
    )
    const input = container.querySelector('input')!
    // FormField cloneElement's FormInput; props spread through to the inner input
    expect(input.getAttribute('aria-describedby')).toBe('search-error')
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })
})

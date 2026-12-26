import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { ChatMessage } from '@/components/business/chat-message'

describe('ChatMessage (a11y)', () => {
  it('has no axe violations for a user message', async () => {
    const { container } = render(<ChatMessage role="user" content="Hello" />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('has no axe violations for an assistant message with timestamp', async () => {
    const { container } = render(
      <ChatMessage role="assistant" content="Hi there!" timestamp="10:01 AM" />,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('has no axe violations for a streaming assistant message', async () => {
    const { container } = render(<ChatMessage role="assistant" content="Thinking" isStreaming />)
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('has no axe violations for a system message', async () => {
    const { container } = render(<ChatMessage role="system" content="Conversation started." />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

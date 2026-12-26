import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { ModelListItem } from '@/components/business/model-list-item'
import { TooltipProvider } from '@/components/ui/tooltip'

const baseModel = {
  id: 'gpt-4o',
  name: 'GPT-4o',
  provider: 'OpenAI',
  family: 'GPT-4',
  contextWindow: 128_000,
  maxOutputTokens: 16_000,
  capabilities: ['streaming', 'function_calling', 'vision'],
  pricing: { inputTokenCost: '5.00', outputTokenCost: '15.00' },
  knowledgeCutoff: '2024-10',
}

describe('ModelListItem (a11y)', () => {
  it('has no axe violations for a static (non-selectable) item', async () => {
    const { container } = render(
      <TooltipProvider>
        <ModelListItem model={baseModel} />
      </TooltipProvider>,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('has no axe violations for a selectable item (selected)', async () => {
    const { container } = render(
      <TooltipProvider>
        <ModelListItem model={baseModel} selected onSelect={() => {}} />
      </TooltipProvider>,
    )
    const row = screen.getByRole('button', { name: /GPT-4o/ })
    expect(row).toHaveAttribute('aria-pressed', 'true')
    expect(row.querySelector('button')).toBeNull()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

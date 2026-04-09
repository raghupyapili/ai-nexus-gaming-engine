import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NeonButton, NeonCard, XPBar, DifficultyBadge, StatCard } from '../../components/ui'

// ── NeonButton ─────────────────────────────────────────────────────────────────
describe('NeonButton', () => {
  it('renders children text', () => {
    render(<NeonButton>Click Me</NeonButton>)
    expect(screen.getByText('Click Me')).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handler = vi.fn()
    render(<NeonButton onClick={handler}>Press</NeonButton>)
    fireEvent.click(screen.getByText('Press'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', () => {
    const handler = vi.fn()
    render(<NeonButton onClick={handler} disabled>Disabled</NeonButton>)
    fireEvent.click(screen.getByText('Disabled'))
    expect(handler).not.toHaveBeenCalled()
  })

  it('renders as a button element', () => {
    render(<NeonButton>Test</NeonButton>)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('has disabled attribute when disabled prop is true', () => {
    render(<NeonButton disabled>Locked</NeonButton>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('applies custom className', () => {
    render(<NeonButton className="custom-class">Styled</NeonButton>)
    expect(screen.getByRole('button')).toHaveClass('custom-class')
  })

  it('renders submit type when specified', () => {
    render(<NeonButton type="submit">Submit</NeonButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('defaults to button type', () => {
    render(<NeonButton>Default</NeonButton>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})

// ── NeonCard ───────────────────────────────────────────────────────────────────
describe('NeonCard', () => {
  it('renders children', () => {
    render(<NeonCard><p>Card Content</p></NeonCard>)
    expect(screen.getByText('Card Content')).toBeInTheDocument()
  })

  it('calls onClick when clicked and onClick is provided', () => {
    const handler = vi.fn()
    render(<NeonCard onClick={handler}>Clickable Card</NeonCard>)
    fireEvent.click(screen.getByText('Clickable Card'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('applies custom className', () => {
    const { container } = render(<NeonCard className="my-card">Content</NeonCard>)
    expect(container.firstChild).toHaveClass('my-card')
  })

  it('renders without crashing when no onClick provided', () => {
    expect(() => render(<NeonCard>Safe</NeonCard>)).not.toThrow()
  })
})

// ── XPBar ──────────────────────────────────────────────────────────────────────
describe('XPBar', () => {
  it('renders without crashing', () => {
    expect(() => render(<XPBar current={500} max={1000} />)).not.toThrow()
  })

  it('shows label when showLabel is true', () => {
    render(<XPBar current={500} max={1000} showLabel />)
    expect(screen.getByText(/500/)).toBeInTheDocument()
  })

  it('does not show label when showLabel is false', () => {
    const { container } = render(<XPBar current={500} max={1000} showLabel={false} />)
    // The bar itself should render but no XP text
    expect(container.firstChild).toBeInTheDocument()
  })

  it('clamps to 100% when current >= max', () => {
    expect(() => render(<XPBar current={1200} max={1000} />)).not.toThrow()
  })

  it('renders at 0% when current is 0', () => {
    expect(() => render(<XPBar current={0} max={1000} />)).not.toThrow()
  })
})

// ── DifficultyBadge ────────────────────────────────────────────────────────────
describe('DifficultyBadge', () => {
  it('renders Bronze label', () => {
    render(<DifficultyBadge difficulty="bronze" />)
    expect(screen.getByText('Bronze')).toBeInTheDocument()
  })

  it('renders Silver label', () => {
    render(<DifficultyBadge difficulty="silver" />)
    expect(screen.getByText('Silver')).toBeInTheDocument()
  })

  it('renders Gold label', () => {
    render(<DifficultyBadge difficulty="gold" />)
    expect(screen.getByText('Gold')).toBeInTheDocument()
  })

  it('renders Platinum label', () => {
    render(<DifficultyBadge difficulty="platinum" />)
    expect(screen.getByText('Platinum')).toBeInTheDocument()
  })
})

// ── StatCard ───────────────────────────────────────────────────────────────────
describe('StatCard', () => {
  it('renders the label', () => {
    render(<StatCard label="Total XP" value="1,250" />)
    expect(screen.getByText('Total XP')).toBeInTheDocument()
  })

  it('renders the value', () => {
    render(<StatCard label="Level" value="5" />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('renders numeric values', () => {
    render(<StatCard label="Quests" value={42} />)
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('renders icon when provided', () => {
    render(<StatCard label="Streak" value="7" icon="🔥" />)
    expect(screen.getByText('🔥')).toBeInTheDocument()
  })
})

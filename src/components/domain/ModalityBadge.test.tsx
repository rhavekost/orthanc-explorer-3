import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ModalityBadge } from './ModalityBadge';

describe.each(['CT', 'MR', 'us', '', 'ZZ'])('ModalityBadge(%s)', (m) => {
  it('renders uppercase label, aria-label, and inline fg+bg from palette', () => {
    render(<ModalityBadge modality={m} />);
    const label = (m || 'OT').toUpperCase();
    const el = screen.getByLabelText(/Modality /);
    expect(el.textContent).toBe(label);
    const style = el.getAttribute('style') ?? '';
    expect(style).toMatch(/color/);
    expect(style).toMatch(/background/);
  });
});

it('always shows the text code (color is never the sole channel)', () => {
  render(<ModalityBadge modality="CT" />);
  expect(screen.getByText('CT')).toBeInTheDocument();
});

it('has no axe violations', async () => {
  const { container } = render(<ModalityBadge modality="CT" />);
  expect(await axe(container)).toHaveNoViolations();
});

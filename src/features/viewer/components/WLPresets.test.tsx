import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { WLPresets } from './WLPresets';

describe('WLPresets', () => {
  it('fires onApply with chosen preset', async () => {
    const onApply = vi.fn();
    render(<WLPresets onApply={onApply} defaultModality="CT" />);
    await userEvent.click(screen.getByRole('button', { name: /w\/l/i }));
    // Radix portal renders into document.body — use findByRole to wait for it
    await userEvent.click(await screen.findByRole('menuitem', { name: /ct lung/i }));
    expect(onApply).toHaveBeenCalledWith({ ww: 1500, wc: -600 });
  });

  it('has no axe violations', async () => {
    const { container } = render(<WLPresets onApply={vi.fn()} defaultModality="CT" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

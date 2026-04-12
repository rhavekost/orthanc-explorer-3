import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ShortcutLegend } from './ShortcutLegend';

describe('ShortcutLegend', () => {
  it('renders a dialog with all shortcuts when open', () => {
    render(<ShortcutLegend open={true} onOpenChange={vi.fn()} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/previous \/ next frame/i)).toBeInTheDocument();
    expect(screen.getByText(/play \/ pause/i)).toBeInTheDocument();
    expect(screen.getByText(/reset view/i)).toBeInTheDocument();
    expect(screen.getByText(/show shortcuts/i)).toBeInTheDocument();
  });

  it('has an accessible name via aria-labelledby', () => {
    render(<ShortcutLegend open={true} onOpenChange={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby');
  });

  it('renders shortcut definitions in a definition list', () => {
    const { container } = render(<ShortcutLegend open={true} onOpenChange={vi.fn()} />);
    const dl = container.ownerDocument.querySelector('dl');
    expect(dl).toBeInTheDocument();
    const dts = container.ownerDocument.querySelectorAll('dt');
    expect(dts.length).toBeGreaterThanOrEqual(5);
  });

  it('does not render dialog content when closed', () => {
    render(<ShortcutLegend open={false} onOpenChange={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    // Radix Dialog renders into a portal on document.body — scan there
    render(<ShortcutLegend open={true} onOpenChange={vi.fn()} />);
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

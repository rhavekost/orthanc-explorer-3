import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { QuickActions } from './QuickActions';

describe('QuickActions', () => {
  it('fires onOpenViewer when Open Viewer clicked', async () => {
    const onOpenViewer = vi.fn();
    render(<QuickActions studyUid="1.2.3" onOpenViewer={onOpenViewer} />);
    await userEvent.click(screen.getByRole('button', { name: /open viewer/i }));
    expect(onOpenViewer).toHaveBeenCalledWith('1.2.3');
  });

  it('copies Study UID via clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<QuickActions studyUid="1.2.3" onOpenViewer={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /copy study uid/i }));
    expect(writeText).toHaveBeenCalledWith('1.2.3');
  });

  it('has no axe violations', async () => {
    const { container } = render(<QuickActions studyUid="1.2.3" onOpenViewer={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

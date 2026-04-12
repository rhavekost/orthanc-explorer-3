import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { TimelineScrubber } from './TimelineScrubber';

describe('TimelineScrubber', () => {
  it('renders current frame in aria-label', () => {
    render(<TimelineScrubber frameIndex={2} totalFrames={10} onChange={vi.fn()} />);
    expect(screen.getByRole('slider').getAttribute('aria-label')).toMatch(/frame 3 of 10/i);
  });

  it('calls onChange with new index', () => {
    const onChange = vi.fn();
    render(<TimelineScrubber frameIndex={0} totalFrames={10} onChange={onChange} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <TimelineScrubber frameIndex={2} totalFrames={10} onChange={vi.fn()} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

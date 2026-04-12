// src/components/domain/SeriesThumbnail.test.tsx
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { loadConfig, __resetConfigForTests } from '@/config/runtime';
import { SeriesThumbnail } from './SeriesThumbnail';

describe('SeriesThumbnail', () => {
  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__OE3_CONFIG__ = { orthancUrl: '', authMode: 'none', features: {} };
    loadConfig();
  });
  afterEach(() => {
    __resetConfigForTests();
    vi.restoreAllMocks();
  });

  it('renders a skeleton until image loads', () => {
    render(<SeriesThumbnail seriesId="abc" alt="Series abc" />);
    expect(screen.getByTestId('series-thumbnail-skeleton')).toBeInTheDocument();
  });

  it('hides skeleton on image load', () => {
    render(<SeriesThumbnail seriesId="abc" alt="Series abc" />);
    fireEvent.load(screen.getByRole('img'));
    expect(screen.queryByTestId('series-thumbnail-skeleton')).toBeNull();
  });

  it('shows fallback on image error', () => {
    render(<SeriesThumbnail seriesId="abc" alt="Series abc" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByTestId('series-thumbnail-fallback')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<SeriesThumbnail seriesId="abc" alt="Series abc" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

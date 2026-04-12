import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { loadConfig, __resetConfigForTests } from '@/config/runtime';
import { SeriesList } from './SeriesList';
import type { Series } from '@/shared/types/dicom';

/* ── Mocks ────────────────────────────────────────────────────────── */

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

/* ── Fixtures ─────────────────────────────────────────────────────── */

const SERIES: Series[] = [
  {
    id: 'series-001',
    studyId: 'study-abc',
    seriesInstanceUID: '1.2.3.4.5.1',
    seriesNumber: 1,
    seriesDescription: 'Chest CT',
    modality: 'CT',
    numberOfInstances: 10,
    firstInstanceId: 'inst-001',
  },
  {
    id: 'series-002',
    studyId: 'study-abc',
    seriesInstanceUID: '1.2.3.4.5.2',
    seriesNumber: 2,
    seriesDescription: 'Axial',
    modality: 'MR',
    numberOfInstances: 5,
    firstInstanceId: 'inst-002',
  },
];

/* ── Helpers ──────────────────────────────────────────────────────── */

function renderList(series: Series[] = SERIES, studyId = 'study-abc') {
  return render(
    <MemoryRouter>
      <SeriesList series={series} studyId={studyId} />
    </MemoryRouter>,
  );
}

/* ── Setup / teardown ─────────────────────────────────────────────── */

beforeEach(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).__OE3_CONFIG__ = { orthancUrl: '', authMode: 'none', features: {} };
  loadConfig();
  mockNavigate.mockReset();
  // Clear sessionStorage so state doesn't leak between tests
  sessionStorage.clear();
});

afterEach(() => {
  __resetConfigForTests();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

/* ── Tests ────────────────────────────────────────────────────────── */

describe('SeriesList', () => {
  it('renders a region with aria-label containing "Series"', () => {
    renderList();
    expect(screen.getByRole('region', { name: /Series/i })).toBeInTheDocument();
  });

  it('renders one collapsible disclosure button per series', () => {
    renderList();
    const triggers = screen.getAllByRole('button', { name: /toggle series/i });
    expect(triggers).toHaveLength(SERIES.length);
  });

  it('series content is hidden by default, then shown after clicking the disclosure button', () => {
    renderList();
    // By default items are collapsed — Quick Actions button should not be visible
    expect(screen.queryByLabelText(/open viewer/i)).toBeNull();

    // Click the first disclosure trigger
    const [firstTrigger] = screen.getAllByRole('button', { name: /toggle series/i });
    fireEvent.click(firstTrigger);

    // Now the Quick Actions "Open Viewer" button should appear
    expect(screen.getByLabelText(/open viewer/i)).toBeInTheDocument();
  });

  it('renders an img element (SeriesThumbnail) for each series', () => {
    renderList();
    // SeriesThumbnail renders <img> elements (one per series, may initially be loading)
    const imgs = screen.getAllByRole('img');
    expect(imgs.length).toBeGreaterThanOrEqual(SERIES.length);
  });

  it('"Open Viewer" QuickActions button navigates to /viewer/:studyId', () => {
    renderList();
    // Open the first collapsible
    const [firstTrigger] = screen.getAllByRole('button', { name: /toggle series/i });
    fireEvent.click(firstTrigger);

    fireEvent.click(screen.getByLabelText(/open viewer/i));
    expect(mockNavigate).toHaveBeenCalledWith('/viewer/study-abc');
  });

  it('persists expanded state in sessionStorage', () => {
    const { unmount } = renderList();
    const [firstTrigger] = screen.getAllByRole('button', { name: /toggle series/i });
    fireEvent.click(firstTrigger);

    // Verify sessionStorage was written
    const stored = sessionStorage.getItem('series-list-open:study-abc');
    expect(stored).not.toBeNull();
    const parsed: string[] = JSON.parse(stored!);
    expect(parsed).toContain('series-001');

    unmount();

    // Re-render — the series should still be open (state restored from sessionStorage)
    renderList();
    expect(screen.getByLabelText(/open viewer/i)).toBeInTheDocument();
  });
});

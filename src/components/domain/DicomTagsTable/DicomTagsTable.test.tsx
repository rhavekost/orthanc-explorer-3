// src/components/domain/DicomTagsTable/DicomTagsTable.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { DicomTagsTable } from './index';
import type { DicomTagRow } from './types';

const rows: DicomTagRow[] = [
  { tag: '(0010,0010)', name: 'PatientName', vr: 'PN', value: 'Doe^John' },
  { tag: '(0010,0020)', name: 'PatientID', vr: 'LO', value: '12345' },
];

describe('DicomTagsTable', () => {
  it('renders headers with scope=col', () => {
    render(<DicomTagsTable rows={rows} />);
    for (const name of ['Tag', 'Name', 'VR', 'Value']) {
      const h = screen.getByRole('columnheader', { name });
      expect(h).toBeInTheDocument();
      expect(h).toHaveAttribute('scope', 'col');
    }
  });

  it('renders a grid with aria-rowcount and a caption', () => {
    render(<DicomTagsTable rows={rows} />);
    const grid = screen.getByRole('grid', { name: /DICOM tags/i });
    expect(grid).toHaveAttribute('aria-rowcount', String(rows.length));
    expect(grid).toHaveAttribute('aria-colcount', '4');
  });

  it('renders row data', () => {
    render(<DicomTagsTable rows={rows} />);
    expect(screen.getByText('(0010,0010)')).toBeInTheDocument();
    expect(screen.getByText('PatientName')).toBeInTheDocument();
    expect(screen.getByText('Doe^John')).toBeInTheDocument();
  });

  it('filters rows by search input', async () => {
    render(<DicomTagsTable rows={rows} />);
    const input = screen.getByLabelText('Search DICOM tags');
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('aria-describedby');
    await userEvent.type(input, 'PatientID');
    expect(screen.queryByText('PatientName')).toBeNull();
    expect(screen.getByText('PatientID')).toBeInTheDocument();
  });

  it('shows empty state when no rows match filter', async () => {
    render(<DicomTagsTable rows={rows} />);
    await userEvent.type(screen.getByLabelText('Search DICOM tags'), 'zzzzzz');
    const statusCells = screen.getAllByRole('status');
    const emptyCell = statusCells.find((el) => /No tags match/i.test(el.textContent ?? ''));
    expect(emptyCell).toBeTruthy();
  });

  it('mounts 5000 rows under 300ms (smoke perf budget)', () => {
    const big: DicomTagRow[] = Array.from({ length: 5000 }, (_, i) => ({
      tag: `(0010,${i.toString(16).padStart(4, '0')})`,
      name: `Tag${i}`,
      vr: 'LO',
      value: String(i),
    }));
    const t0 = performance.now();
    render(<DicomTagsTable rows={big} />);
    expect(performance.now() - t0).toBeLessThan(300);
  });

  it('has no axe violations', async () => {
    const { container } = render(<DicomTagsTable rows={rows} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

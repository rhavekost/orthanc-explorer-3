import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DicomTagBrowser from './DicomTagBrowser';
import type { DicomTagEntry } from './DicomTagBrowser';

const mockStudy = {
  patientName: 'DOE^JOHN',
  patientId: 'P001',
  studyInstanceUID: '1.2.3.4',
  studyDate: new Date('2024-01-15'),
};

const mockTags: DicomTagEntry[] = [
  { tag: '(0008,0020)', name: 'Study Date', vr: 'DA', value: '20240115' },
  { tag: '(0010,0010)', name: "Patient's Name", vr: 'PN', value: 'DOE^JOHN' },
  { tag: '(0010,0020)', name: 'Patient ID', vr: 'LO', value: 'P001' },
];

describe('DicomTagBrowser', () => {
  it("renders a columnheader named 'Tag'", () => {
    render(<DicomTagBrowser study={mockStudy} tags={mockTags} />);
    // DicomTagsTable renders the table with role="grid"; the old custom table did not.
    // The columnheader must be inside a grid to confirm DicomTagsTable is used.
    const grid = screen.getByRole('grid');
    expect(grid).toBeInTheDocument();
    const tagHeader = screen.getByRole('columnheader', { name: 'Tag' });
    expect(tagHeader).toBeInTheDocument();
    expect(grid).toContainElement(tagHeader);
  });
});

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MetadataCard } from './MetadataCard';

describe('MetadataCard', () => {
  it('renders title and all fields', () => {
    render(
      <MetadataCard
        title="Patient"
        fields={[
          { label: 'Name', value: 'Doe^John' },
          { label: 'MRN', value: '12345', mono: true },
        ]}
      />,
    );
    expect(screen.getByText('Patient')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Doe^John')).toBeInTheDocument();
    expect(screen.getByText('12345')).toHaveClass('font-mono');
  });

  it('renders em-dash for undefined values', () => {
    render(<MetadataCard title="T" fields={[{ label: 'X', value: undefined }]} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('renders actions slot when provided', () => {
    render(<MetadataCard title="T" fields={[]} actions={<button>Act</button>} />);
    expect(screen.getByRole('button', { name: 'Act' })).toBeInTheDocument();
  });

  it('wraps fields in a <dl> with labelled region', () => {
    const { container } = render(
      <MetadataCard title="Patient" fields={[{ label: 'Name', value: 'Doe' }]} />,
    );
    expect(container.querySelector('dl')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Patient' })).toBeInTheDocument();
  });

  it('sets a title attribute on truncated values for tooltip overflow', () => {
    render(<MetadataCard title="T" fields={[{ label: 'X', value: 'very long value' }]} />);
    expect(screen.getByText('very long value')).toHaveAttribute('title', 'very long value');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <MetadataCard title="Patient" fields={[{ label: 'Name', value: 'Doe^John' }]} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

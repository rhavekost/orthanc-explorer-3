import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export interface MetadataField {
  label: string;
  value: ReactNode;
  mono?: boolean;
}

interface MetadataCardProps {
  title: string;
  fields: MetadataField[];
  actions?: ReactNode;
  className?: string;
}

export function MetadataCard({ title, fields, actions, className }: MetadataCardProps) {
  const titleId = `mdcard-${title.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <Card className={cn('overflow-hidden', className)} role="region" aria-labelledby={titleId}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle id={titleId} className="text-sm font-semibold tracking-tight">
          {title}
        </CardTitle>
        {actions}
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-4 gap-y-2 text-sm">
          {fields.map((f) => (
            <div key={f.label} className="contents">
              <dt className="text-muted-foreground">{f.label}</dt>
              <dd
                className={cn('truncate', f.mono && 'font-mono text-xs')}
                title={
                  typeof f.value === 'string' || typeof f.value === 'number'
                    ? String(f.value)
                    : undefined
                }
              >
                {f.value ?? '—'}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

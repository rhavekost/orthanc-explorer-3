// src/components/domain/DicomTagsTable/index.tsx
import { useId, useMemo, useRef, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { tokens } from '@/design-system/tokens';
import type { DicomTagRow } from './types';
import { CopyCell } from './copyCell';

interface Props {
  rows: DicomTagRow[];
  className?: string;
  loading?: boolean;
}

export function DicomTagsTable({ rows, className, loading = false }: Props) {
  const [filter, setFilter] = useState('');
  const parentRef = useRef<HTMLDivElement>(null);
  const countId = useId();
  const captionId = useId();

  const columns = useMemo<ColumnDef<DicomTagRow>[]>(
    () => [
      { accessorKey: 'tag', header: 'Tag', size: 140, minSize: 100 },
      { accessorKey: 'name', header: 'Name', size: 240, minSize: 140 },
      { accessorKey: 'vr', header: 'VR', size: 60, minSize: 48 },
      {
        accessorKey: 'value',
        header: 'Value',
        size: 420,
        minSize: 160,
        cell: ({ getValue }) => {
          const v = String(getValue() ?? '');
          return (
            <div className="group flex items-center justify-between gap-2">
              <span className="truncate font-mono text-xs" title={v}>
                {v}
              </span>
              <CopyCell text={v} />
            </div>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: { globalFilter: filter },
    onGlobalFilterChange: setFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    columnResizeMode: 'onChange',
    enableColumnResizing: true,
  });

  const vrows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: vrows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 32,
    overscan: 12,
  });

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Input
        type="search"
        placeholder="Search tags, names, or values…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="max-w-sm"
        aria-label="Search DICOM tags"
        aria-describedby={countId}
      />
      <div ref={parentRef} className="relative h-[60vh] overflow-auto rounded-md border">
        <table
          style={{ width: table.getCenterTotalSize() }}
          className="w-full text-sm"
          role="grid"
          aria-labelledby={captionId}
          aria-rowcount={rows.length}
          aria-colcount={4}
        >
          <caption id={captionId} className="sr-only">
            DICOM tags — use the search field above to filter by tag, name, or value.
          </caption>
          <thead className="sticky top-0 bg-muted" style={{ zIndex: tokens.z.sticky }}>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    scope="col"
                    style={{ width: h.getSize() }}
                    className="relative border-b px-3 py-2 text-left font-medium"
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                    {/*
                      Resize handle: 4px visual / 20px hit area via ::before pseudo.
                      Keyboard column resize is not implemented (known WCAG 2.1.1 gap);
                      the handle is aria-hidden so AT ignores it.
                    */}
                    <div
                      onMouseDown={h.getResizeHandler()}
                      onTouchStart={h.getResizeHandler()}
                      aria-hidden="true"
                      className={cn(
                        'absolute right-0 top-0 h-full w-1 cursor-col-resize select-none',
                        'bg-transparent hover:bg-primary/40 motion-reduce:transition-none',
                        "before:absolute before:inset-[-8px] before:content-['']",
                        h.column.getIsResizing() && 'bg-primary',
                      )}
                    />
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
            {vrows.length === 0 && !loading && (
              <tr>
                <td
                  colSpan={4}
                  className="p-6 text-center text-sm text-muted-foreground"
                  role="status"
                >
                  No tags match <span className="font-mono">&ldquo;{filter}&rdquo;</span>.
                </td>
              </tr>
            )}
            {rowVirtualizer.getVirtualItems().map((vi) => {
              const row = vrows[vi.index];
              return (
                <tr
                  key={row.id}
                  aria-rowindex={vi.index + 1}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${vi.start}px)`,
                    height: vi.size,
                  }}
                  className="border-b hover:bg-accent/40 focus-within:bg-accent/40"
                >
                  {row.getVisibleCells().map((c) => (
                    <td
                      key={c.id}
                      style={{ width: c.column.getSize() }}
                      className="truncate px-3 py-1"
                    >
                      {flexRender(
                        c.column.columnDef.cell ?? c.column.columnDef.header,
                        c.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p id={countId} role="status" aria-live="polite" className="text-xs text-muted-foreground">
        {vrows.length} of {rows.length} tags
      </p>
    </div>
  );
}

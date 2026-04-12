import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface ShortcutLegendProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS: { key: string; action: string }[] = [
  { key: '← / →', action: 'Previous / next frame' },
  { key: 'Space', action: 'Play / pause' },
  { key: 'r', action: 'Reset view' },
  { key: 'i', action: 'Invert (coming soon)' },
  { key: '?', action: 'Show shortcuts' },
];

export function ShortcutLegend({ open, onOpenChange }: ShortcutLegendProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {SHORTCUTS.map(({ key, action }) => (
            <div key={key} className="contents">
              <dt className="font-mono font-semibold text-muted-foreground">
                <kbd>{key}</kbd>
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}

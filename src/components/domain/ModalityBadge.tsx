import { Badge } from '@/components/ui/badge';
import { getModalityPalette } from '@/design-system/tokens';
import { cn } from '@/lib/utils';

interface ModalityBadgeProps {
  modality: string;
  className?: string;
}

export function ModalityBadge({ modality, className }: ModalityBadgeProps) {
  const normalized = (modality || 'OT').toUpperCase();
  const { fg, bg } = getModalityPalette(normalized);
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-mono text-[0.7rem] font-semibold tracking-wide',
        'border-transparent',
        className,
      )}
      style={{ color: fg, backgroundColor: bg, borderColor: fg }}
      aria-label={`Modality ${normalized}`}
    >
      {normalized}
    </Badge>
  );
}

import { Button } from '@/components/ui/button';
import { Eye, Copy } from 'lucide-react';
import { logger } from '@/lib/logger';

interface QuickActionsProps {
  studyUid: string;
  onOpenViewer: (uid: string) => void;
  className?: string;
}

export function QuickActions({ studyUid, onOpenViewer, className }: QuickActionsProps) {
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(studyUid);
    } catch (err) {
      logger.error('clipboard.writeText failed', {
        errorCode: err instanceof Error ? err.name : 'unknown',
      });
    }
  };
  return (
    <div className={className}>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => onOpenViewer(studyUid)}
        aria-label="Open viewer"
      >
        <Eye className="mr-1 h-4 w-4" /> Open Viewer
      </Button>
      <Button size="sm" variant="ghost" onClick={onCopy} aria-label="Copy study UID">
        <Copy className="mr-1 h-4 w-4" /> Copy UID
      </Button>
    </div>
  );
}

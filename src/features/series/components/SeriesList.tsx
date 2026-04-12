import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { SeriesThumbnail } from '@/components/domain/SeriesThumbnail';
import { ModalityBadge } from '@/components/domain/ModalityBadge';
import { QuickActions } from '@/components/domain/QuickActions';
import type { Series } from '@/shared/types/dicom';
import { readOpenIds, writeOpenIds } from './seriesListStorage';

interface SeriesListProps {
  series: Series[];
  studyId: string;
}

export function SeriesList({ series, studyId }: SeriesListProps) {
  const navigate = useNavigate();

  const [openIds, setOpenIds] = useState<Set<string>>(() => readOpenIds(studyId));

  const toggle = useCallback(
    (seriesId: string) => {
      setOpenIds((prev) => {
        const next = new Set(prev);
        if (next.has(seriesId)) {
          next.delete(seriesId);
        } else {
          next.add(seriesId);
        }
        writeOpenIds(studyId, next);
        return next;
      });
    },
    [studyId],
  );

  // Fix 3: use the uid argument rather than closing over studyId
  const handleOpenViewer = useCallback((uid: string) => {
    navigate(`/viewer/${uid}`);
  }, [navigate]);

  return (
    <section role="region" aria-label={`Series (${series.length})`} className="space-y-2">
      {series.map((s) => {
        const isOpen = openIds.has(s.id);
        return (
          <Collapsible key={s.id} open={isOpen} onOpenChange={() => toggle(s.id)}>
            <div className="border rounded-lg overflow-hidden">
              {/* Header row — always visible */}
              {/* Fix 2: guard transition-colors with motion-reduce */}
              <div className="flex items-center gap-3 p-3 bg-card hover:bg-muted/40 transition-colors motion-reduce:transition-none">
                <CollapsibleTrigger asChild>
                  {/* Fix 1: expand touch target to 44×44px via ::before pseudo-element */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="relative h-6 w-6 p-0 shrink-0 before:absolute before:inset-[-10px] before:content-['']"
                    aria-label={`Toggle series ${s.seriesNumber}`}
                  >
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>

                <SeriesThumbnail
                  seriesId={s.id}
                  alt={s.seriesDescription ?? `Series #${s.seriesNumber}`}
                  className="shrink-0"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <ModalityBadge modality={s.modality} />
                    <span className="text-xs text-muted-foreground">#{s.seriesNumber}</span>
                  </div>
                  <p className="text-sm font-medium truncate">
                    {s.seriesDescription ?? 'No description'}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.numberOfInstances} instances</p>
                </div>
              </div>

              {/* Collapsible content */}
              <CollapsibleContent>
                <div className="border-t bg-muted/20 px-4 py-3 flex items-center gap-3 flex-wrap">
                  <QuickActions studyUid={studyId} onOpenViewer={handleOpenViewer} />

                  {/* Fix 5: disambiguate aria-label for screen readers */}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`View details for series ${s.seriesDescription || s.seriesNumber}`}
                    onClick={() => navigate(`/studies/${studyId}/series/${s.id}`)}
                  >
                    View Details
                  </Button>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </section>
  );
}

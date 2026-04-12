// src/components/domain/SeriesThumbnail.tsx
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getConfig } from "@/config/runtime";

interface SeriesThumbnailProps {
  seriesId: string;
  alt: string;
  className?: string;
}

function buildPreviewUrl(seriesId: string): string {
  const { orthancUrl } = getConfig();
  const path = `/series/${seriesId}/preview`;
  return orthancUrl ? `${orthancUrl}${path}` : path;
}

export function SeriesThumbnail({ seriesId, alt, className }: SeriesThumbnailProps) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const src = buildPreviewUrl(seriesId);

  return (
    <div className={cn("relative h-24 w-24 overflow-hidden rounded-md bg-muted", className)}>
      {state === "loading" && (
        <Skeleton data-testid="series-thumbnail-skeleton" className="absolute inset-0" />
      )}
      {state === "error" ? (
        <div
          data-testid="series-thumbnail-fallback"
          className="flex h-full w-full items-center justify-center text-xs text-muted-foreground"
        >
          n/a
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={cn(
            "h-full w-full object-cover transition-opacity motion-reduce:transition-none",
            state === "ready" ? "opacity-100" : "opacity-0",
          )}
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
        />
      )}
    </div>
  );
}

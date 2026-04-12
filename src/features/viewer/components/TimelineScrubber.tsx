import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

interface TimelineScrubberProps {
  frameIndex: number;
  totalFrames: number;
  onChange: (index: number) => void;
  className?: string;
}

export function TimelineScrubber({
  frameIndex,
  totalFrames,
  onChange,
  className,
}: TimelineScrubberProps) {
  if (totalFrames <= 1) return null;

  const ariaLabel = `Frame ${frameIndex + 1} of ${totalFrames}`;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <SliderPrimitive.Root
        value={[frameIndex]}
        min={0}
        max={totalFrames - 1}
        step={1}
        onValueChange={([v]) => onChange(v)}
        className="relative flex w-full flex-1 touch-none select-none items-center motion-reduce:[&_[data-radix-slider-thumb]]:transition-none"
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
          <SliderPrimitive.Range className="absolute h-full bg-primary" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label={ariaLabel}
          aria-valuetext={ariaLabel}
          className="block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
        />
      </SliderPrimitive.Root>
      {/* Visible counter — not color-only, paired with slider for redundancy. */}
      <span
        className="min-w-[4ch] text-right font-mono text-xs tabular-nums text-muted-foreground"
        aria-hidden="true"
      >
        {frameIndex + 1}/{totalFrames}
      </span>
    </div>
  );
}

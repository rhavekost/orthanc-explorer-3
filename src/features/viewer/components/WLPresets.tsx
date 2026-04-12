import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const WL_PRESETS = {
  'CT Soft Tissue': { ww: 400, wc: 40 },
  'CT Lung': { ww: 1500, wc: -600 },
  'CT Bone': { ww: 1800, wc: 400 },
  'CT Brain': { ww: 80, wc: 40 },
  'MR Default': { ww: 200, wc: 100 },
} as const;

export type WLPreset = { ww: number; wc: number };

interface WLPresetsProps {
  onApply: (preset: WLPreset) => void;
  /** TODO(task-4.4): use to auto-highlight CT vs MR preset group when viewer wires this component */
  defaultModality?: string;
}

export function WLPresets({ onApply }: WLPresetsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          W/L
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {Object.entries(WL_PRESETS).map(([name, p]) => (
          <DropdownMenuItem key={name} onSelect={() => onApply(p)}>
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

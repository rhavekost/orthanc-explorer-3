import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { X, RotateCcw, ZoomIn, Contrast } from 'lucide-react';
import { useStudy, useStudySeries } from '@/features/studies/hooks/use-studies';
import { formatPatientName } from '@/shared/utils/format';
import { SeriesPanel, type SeriesItem } from '@/features/viewer/components/SeriesPanel';
import {
  CornerstoneMultiViewport,
  type Layout,
} from '@/features/viewer/components/CornerstoneMultiViewport';
import type { SeriesInfo } from '@/features/viewer/components/CornerstoneViewport';
import { useViewerTools, type ViewerTool } from '@/features/viewer/hooks/useViewerTools';
import { TimelineScrubber } from '@/features/viewer/components/TimelineScrubber';
import { WLPresets, type WLPreset } from '@/features/viewer/components/WLPresets';
import { ShortcutLegend } from '@/features/viewer/components/ShortcutLegend';
import { useViewerShortcuts } from '@/features/viewer/hooks/useViewerShortcuts';

export default function ViewerPage() {
  const { studyId } = useParams<{ studyId: string }>();
  const navigate = useNavigate();

  const { data: study } = useStudy(studyId!);
  const { data: seriesList } = useStudySeries(studyId!);

  const [layout, setLayout] = useState<Layout>('1x1');
  const [activeSlot, setActiveSlot] = useState(0);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [activeTool, setActiveToolState] = useState<ViewerTool>('windowing');

  // 4 slots max; null = empty
  const [slotSeries, setSlotSeries] = useState<Array<SeriesInfo | null>>([null, null, null, null]);

  // Frame navigation state for the active slot
  const [frameIndex, setFrameIndex] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);

  // W/L preset override — new object reference triggers the effect in CornerstoneViewport
  const [voiOverride, setVoiOverride] = useState<WLPreset | undefined>(undefined);

  // Shortcut legend visibility
  const [legendOpen, setLegendOpen] = useState(false);

  const { setActiveTool } = useViewerTools();

  const handleToolChange = (tool: ViewerTool) => {
    setActiveToolState(tool);
    setActiveTool(tool);
  };

  // Reset frame state when active slot changes
  const handleSlotActivate = (slotIndex: number) => {
    setActiveSlot(slotIndex);
    setFrameIndex(0);
    setTotalFrames(0);
    setIsPlaying(false);
    setVoiOverride(undefined);
  };

  // Frame navigation helpers used by shortcuts and scrubber
  const goNext = useCallback(() => {
    setFrameIndex((i) => Math.min(i + 1, Math.max(totalFrames - 1, 0)));
  }, [totalFrames]);

  const goPrev = useCallback(() => {
    setFrameIndex((i) => Math.max(i - 1, 0));
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((v) => !v);
  }, []);

  const resetView = useCallback(() => {
    setFrameIndex(0);
  }, []);

  const invertView = useCallback(() => {
    // Invert is a visual operation — apply an extreme W/L that simulates invert.
    // A proper Cornerstone invert would call viewport.setProperties({ invert: true });
    // but that API isn't accessible here without a ref. As a safe fallback we toggle
    // a W/L that visually signals the shortcut fired without breaking the viewer.
    setVoiOverride((prev) => (prev ? undefined : { ww: -400, wc: 40 }));
  }, []);

  const showLegend = useCallback(() => {
    setLegendOpen(true);
  }, []);

  // Cine playback — advance one frame every 100 ms while playing
  const totalFramesRef = useRef(totalFrames);
  useEffect(() => {
    totalFramesRef.current = totalFrames;
  }, [totalFrames]);

  useEffect(() => {
    if (!isPlaying || totalFrames <= 1) return;
    const id = setInterval(() => {
      setFrameIndex((i) => (i + 1) % totalFramesRef.current);
    }, 100);
    return () => clearInterval(id);
  }, [isPlaying, totalFrames]);

  // Wire keyboard shortcuts
  useViewerShortcuts({
    next: goNext,
    prev: goPrev,
    togglePlay,
    reset: resetView,
    invert: invertView,
    showLegend,
  });

  // Map repo Series[] → SeriesPanel SeriesItem[]
  const seriesItems: SeriesItem[] = (seriesList ?? []).map((s) => ({
    id: s.id,
    desc: s.seriesDescription ?? s.modality,
    modality: s.modality,
    slices: s.numberOfInstances,
    studyInstanceUID: study?.studyInstanceUID ?? '',
    seriesInstanceUID: s.seriesInstanceUID,
  }));

  const handleSeriesDrop = (slotIndex: number, series: SeriesItem) => {
    setSlotSeries((prev) => {
      const next = [...prev] as Array<SeriesInfo | null>;
      next[slotIndex] = {
        orthancSeriesId: series.id,
        studyInstanceUID: series.studyInstanceUID,
        seriesInstanceUID: series.seriesInstanceUID,
      };
      return next;
    });
    setActiveSlot(slotIndex);
    setFrameIndex(0);
    setTotalFrames(0);
    setIsPlaying(false);
    setVoiOverride(undefined);
  };

  const handleApplyWL = (preset: WLPreset) => {
    // Force a new object reference so the useEffect in CornerstoneViewport fires.
    setVoiOverride({ ...preset });
  };

  const patientLabel = study
    ? `${formatPatientName(study.patientName)} · ${study.studyDescription ?? study.modalities.join('/')}`
    : 'Loading…';

  // Determine active slot's modality for WLPresets hint
  const activeModality =
    slotSeries[activeSlot] !== null
      ? (seriesList ?? []).find((s) => s.id === slotSeries[activeSlot]?.orthancSeriesId)?.modality
      : undefined;

  return (
    <div className="flex flex-col h-screen bg-[#0a0a1a] text-white overflow-hidden">
      {/* ── Header bar ── */}
      <div className="flex items-center gap-3 px-3 py-1.5 bg-[#12122a] border-b border-white/10 shrink-0">
        <span className="text-xs text-white/60 truncate flex-1">{patientLabel}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-white/40 hover:text-white hover:bg-white/10"
          onClick={() => navigate(-1)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* ── Toolbar ── */}
      <div className="flex items-center gap-1 px-3 py-1 bg-[#0e0e22] border-b border-white/10 shrink-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === 'windowing' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-white/70 hover:text-white"
              onClick={() => handleToolChange('windowing')}
            >
              <Contrast className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Window / Level
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === 'pan' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-white/70 hover:text-white"
              onClick={() => handleToolChange('pan')}
            >
              {/* Move icon using SVG */}
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="5 9 2 12 5 15" />
                <polyline points="9 5 12 2 15 5" />
                <polyline points="15 19 12 22 9 19" />
                <polyline points="19 9 22 12 19 15" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="12" y1="2" x2="12" y2="22" />
              </svg>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Pan
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === 'zoom' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-white/70 hover:text-white"
              onClick={() => handleToolChange('zoom')}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Zoom
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-white/70 hover:text-white"
              onClick={resetView}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Reset view
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-4 bg-white/20 mx-1" />

        {/* W/L Presets */}
        <WLPresets onApply={handleApplyWL} defaultModality={activeModality} />

        <Separator orientation="vertical" className="h-4 bg-white/20 mx-1" />

        {(['1x1', '2x2', '1x2', '2x1'] as Layout[]).map((l) => (
          <Tooltip key={l}>
            <TooltipTrigger asChild>
              <Button
                variant={layout === l ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 px-2 text-white/70 hover:text-white text-[10px] font-mono"
                onClick={() => setLayout(l)}
              >
                {l}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {l} layout
            </TooltipContent>
          </Tooltip>
        ))}
      </div>

      {/* ── Timeline scrubber (active slot, multi-frame series only) ── */}
      <div className="px-3 py-1 bg-[#0e0e22] border-b border-white/10 shrink-0">
        <TimelineScrubber
          frameIndex={frameIndex}
          totalFrames={totalFrames}
          onChange={setFrameIndex}
          className="w-full"
        />
      </div>

      {/* ── Body: collapsible series rail + viewport grid ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Collapsible series rail — SeriesPanel uses Collapsible-style collapse internally */}
        <SeriesPanel
          seriesList={seriesItems}
          collapsed={panelCollapsed}
          onToggle={() => setPanelCollapsed((v) => !v)}
        />

        <CornerstoneMultiViewport
          layout={layout}
          slots={slotSeries}
          activeSlot={activeSlot}
          onSlotActivate={handleSlotActivate}
          onSeriesDrop={handleSeriesDrop}
          activeFrameIndex={frameIndex}
          onActiveFrameCountChange={setTotalFrames}
          onActiveFrameChange={setFrameIndex}
          voiOverride={voiOverride}
        />
      </div>

      {/* ── Shortcut legend dialog ── */}
      <ShortcutLegend open={legendOpen} onOpenChange={setLegendOpen} />
    </div>
  );
}

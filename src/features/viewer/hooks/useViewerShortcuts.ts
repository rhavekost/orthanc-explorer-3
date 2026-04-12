import { useEffect } from "react";

export interface ViewerShortcutHandlers {
  next: () => void;
  prev: () => void;
  togglePlay: () => void;
  reset: () => void;
  invert: () => void;
  showLegend: () => void;
}

export function useViewerShortcuts(h: ViewerShortcutHandlers) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) return;
      switch (e.key) {
        case "ArrowLeft":  h.prev(); break;
        case "ArrowRight": h.next(); break;
        case " ":          e.preventDefault(); h.togglePlay(); break;
        case "r":          h.reset(); break;
        case "i":          h.invert(); break;
        case "?":          h.showLegend(); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [h]);
}

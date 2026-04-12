import { useEffect, useRef } from "react";

export interface ViewerShortcutHandlers {
  next: () => void;
  prev: () => void;
  togglePlay: () => void;
  reset: () => void;
  invert: () => void;
  showLegend: () => void;
}

export function useViewerShortcuts(h: ViewerShortcutHandlers) {
  const hRef = useRef(h);
  useEffect(() => {
    hRef.current = h;
  }); // sync ref every render (no dep array = always runs)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) return;
      switch (e.key) {
        case "ArrowLeft":  hRef.current.prev(); break;
        case "ArrowRight": hRef.current.next(); break;
        case " ":          e.preventDefault(); hRef.current.togglePlay(); break;
        case "r":          hRef.current.reset(); break;
        case "i":          hRef.current.invert(); break;
        case "?":          hRef.current.showLegend(); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []); // listener registered once
}

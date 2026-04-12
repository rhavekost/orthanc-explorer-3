import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useViewerShortcuts } from "./useViewerShortcuts";

const makeHandlers = () => ({
  next: vi.fn(),
  prev: vi.fn(),
  togglePlay: vi.fn(),
  reset: vi.fn(),
  invert: vi.fn(),
  showLegend: vi.fn(),
});

describe("useViewerShortcuts", () => {
  it("calls next/prev on ArrowRight/ArrowLeft", () => {
    const h = makeHandlers();
    renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(h.next).toHaveBeenCalled();
    expect(h.prev).toHaveBeenCalled();
  });

  it("opens legend on ?", () => {
    const h = makeHandlers();
    renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "?" }));
    expect(h.showLegend).toHaveBeenCalled();
  });

  it("ignores events originating from input elements", () => {
    const h = makeHandlers();
    renderHook(() => useViewerShortcuts(h));
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(h.next).not.toHaveBeenCalled();
    input.remove();
  });
});

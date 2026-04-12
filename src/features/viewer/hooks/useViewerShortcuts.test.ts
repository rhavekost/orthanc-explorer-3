import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useViewerShortcuts } from './useViewerShortcuts';

const makeHandlers = () => ({
  next: vi.fn(),
  prev: vi.fn(),
  togglePlay: vi.fn(),
  reset: vi.fn(),
  invert: vi.fn(),
  showLegend: vi.fn(),
});

describe('useViewerShortcuts', () => {
  it('calls next/prev on ArrowRight/ArrowLeft', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(h.next).toHaveBeenCalled();
    expect(h.prev).toHaveBeenCalled();
    unmount();
  });

  it('opens legend on ?', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
    expect(h.showLegend).toHaveBeenCalled();
    unmount();
  });

  it('calls togglePlay on Space', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(h.togglePlay).toHaveBeenCalled();
    unmount();
  });

  it('calls reset on r', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
    expect(h.reset).toHaveBeenCalled();
    unmount();
  });

  it('calls invert on i', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'i' }));
    expect(h.invert).toHaveBeenCalled();
    unmount();
  });

  it('ignores events originating from input elements', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(h.next).not.toHaveBeenCalled();
    input.remove();
    unmount();
  });

  it('ignores events originating from textarea elements', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    const textarea = document.createElement('textarea');
    document.body.appendChild(textarea);
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(h.next).not.toHaveBeenCalled();
    textarea.remove();
    unmount();
  });

  it('ignores events originating from contentEditable elements', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    const div = document.createElement('div');
    // jsdom does not implement isContentEditable; define it manually to simulate a real browser
    Object.defineProperty(div, 'isContentEditable', { value: true, configurable: true });
    document.body.appendChild(div);
    div.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(h.next).not.toHaveBeenCalled();
    div.remove();
    unmount();
  });

  it('removes listener on unmount', () => {
    const h = makeHandlers();
    const { unmount } = renderHook(() => useViewerShortcuts(h));
    unmount();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(h.next).not.toHaveBeenCalled();
  });
});

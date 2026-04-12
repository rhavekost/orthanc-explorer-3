import '@testing-library/jest-dom';
import { vi } from 'vitest';

// TanStack Virtual measures element dimensions to determine visible rows.
// jsdom always reports 0 for element sizing, so the virtualizer renders no
// rows at all. Mock the relevant properties so every element appears to be
// 800px tall — enough for the virtualizer's default estimateSize (32px) to
// produce virtual items for typical test data sizes.
Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
  configurable: true,
  get() {
    return 800;
  },
});
Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
  configurable: true,
  get() {
    return 1024;
  },
});

vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
  width: 1024,
  height: 800,
  top: 0,
  left: 0,
  right: 1024,
  bottom: 800,
  x: 0,
  y: 0,
  toJSON: () => ({}),
} as DOMRect);

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

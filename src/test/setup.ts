import '@testing-library/jest-dom';
import { vi, beforeEach, afterEach } from 'vitest';

if (typeof Blob.prototype.arrayBuffer !== 'function') {
  Object.defineProperty(Blob.prototype, 'arrayBuffer', {
    value: function arrayBuffer(this: Blob): Promise<ArrayBuffer> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.readAsArrayBuffer(this);
      });
    },
  });
}

if (typeof Blob.prototype.stream !== 'function') {
  Object.defineProperty(Blob.prototype, 'stream', {
    value: function stream(this: Blob): ReadableStream<Uint8Array> {
      return new ReadableStream({
        start: async (controller) => {
          controller.enqueue(new Uint8Array(await this.arrayBuffer()));
          controller.close();
        },
      });
    },
  });
}

// Radix UI primitives (Slider, etc.) use ResizeObserver internally.
// jsdom doesn't implement it, so provide a no-op stub.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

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

// getBoundingClientRect spy is registered per-test so it can be properly
// restored via afterEach, making the spy restoreable without leaking across
// test files.
let getBoundingClientRectSpy: ReturnType<typeof vi.spyOn> | null = null;

beforeEach(() => {
  getBoundingClientRectSpy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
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
});

afterEach(() => {
  getBoundingClientRectSpy?.mockRestore();
  getBoundingClientRectSpy = null;
});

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

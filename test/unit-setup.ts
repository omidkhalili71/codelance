import { vi } from "vitest";

// jsdom ships no IntersectionObserver, and the header nav assumes a real
// browser, so every unit test that renders it needs this stand-in.
class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

if (!("IntersectionObserver" in globalThis)) {
  vi.stubGlobal("IntersectionObserver", NoopIntersectionObserver);
}

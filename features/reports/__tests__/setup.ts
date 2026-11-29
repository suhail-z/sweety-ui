import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(cleanup);

const computedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = element => computedStyle(element);

Object.defineProperty(window, 'matchMedia', {
  value: vi.fn(query => ({
    matches: false, media: query, addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
  })),
});

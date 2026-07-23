import "@testing-library/jest-dom/vitest";

Object.defineProperty(globalThis, "crypto", {
  value: {
    getRandomValues: (array: Uint32Array) => {
      array[0] = 0;
      return array;
    }
  },
  configurable: true
});

import "@testing-library/jest-dom/vitest";

const createMemoryStorage = (): Storage => {
  const store = new Map<string, string>();

  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => store.delete(key),
    setItem: (key, value) => store.set(key, value)
  };
};

if (!window.localStorage) {
  Object.defineProperty(window, "localStorage", {
    value: createMemoryStorage(),
    configurable: true
  });
}

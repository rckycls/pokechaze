export function chooseRandomItem<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("Cannot choose from an empty list.");
  }

  const max = 0xffffffff;
  const random = new Uint32Array(1);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(random);
    return items[random[0] % items.length];
  }

  return items[Math.floor(Math.random() * items.length)];
}

export function chooseRandomIndex(length: number): number {
  return chooseRandomItem(Array.from({ length }, (_, index) => index));
}

export function randomIntegerBetween(min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
    throw new Error("Invalid random integer range.");
  }

  const span = max - min + 1;
  const random = new Uint32Array(1);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(random);
    return min + (random[0] % span);
  }

  return min + Math.floor(Math.random() * span);
}

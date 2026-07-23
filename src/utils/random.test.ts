import { describe, expect, it } from "vitest";
import { chooseRandomItem, randomIntegerBetween } from "./random";

describe("random utility", () => {
  it("selects from a filtered pool and rejects empty pools", () => {
    expect(chooseRandomItem(["pikachu", "gengar"])).toBe("pikachu");
    expect(() => chooseRandomItem([])).toThrow("empty");
  });

  it("generates an integer inside an inclusive range", () => {
    expect(randomIntegerBetween(10, 40)).toBe(10);
    expect(() => randomIntegerBetween(40, 10)).toThrow("range");
  });
});

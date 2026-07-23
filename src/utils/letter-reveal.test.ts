import { describe, expect, it } from "vitest";
import { getHiddenName, getInitialRevealedIndexes, isNameFullyVisible, revealRandomLetter, shouldRevealHint } from "./letter-reveal";

describe("letter reveal", () => {
  it("keeps punctuation visible", () => {
    const indexes = getInitialRevealedIndexes("Mr. Mime", "normal");
    expect(getHiddenName("Mr. Mime", indexes)).toBe("_ _ .   _ _ _ _");
  });

  it("reveals repeated letters together", () => {
    const indexes = revealRandomLetter("Eevee", []);
    expect(getHiddenName("Eevee", indexes)).toBe("E E _ E E");
  });

  it("supports easy, normal, and hard hint cadence", () => {
    expect(getInitialRevealedIndexes("Pikachu", "easy").length).toBeGreaterThan(0);
    expect(shouldRevealHint("normal", 1)).toBe(true);
    expect(shouldRevealHint("hard", 1)).toBe(false);
    expect(shouldRevealHint("hard", 2)).toBe(true);
  });

  it("detects complete visibility", () => {
    expect(isNameFullyVisible("Ho-Oh", [0, 1, 3, 4])).toBe(true);
  });
});

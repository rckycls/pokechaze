import { describe, expect, it } from "vitest";
import { canonicalPokemonGuess, isCorrectPokemonGuess, normalizePokemonName } from "./guess-normalization";

describe("guess normalization", () => {
  it("accepts punctuation and spacing variations", () => {
    expect(normalizePokemonName("Mr. Mime")).toBe("mrmime");
    expect(isCorrectPokemonGuess("mr-mime", "Mr. Mime", "mr-mime")).toBe(true);
    expect(isCorrectPokemonGuess("MR MIME", "Mr. Mime", "mr-mime")).toBe(true);
  });

  it("handles aliases and accented names", () => {
    expect(canonicalPokemonGuess("Farfetch'd")).toBe("farfetchd");
    expect(canonicalPokemonGuess("Flabébé")).toBe("flabebe");
    expect(canonicalPokemonGuess("Nidoran♀")).toBe("nidoranfemale");
  });

  it("does not use fuzzy matching", () => {
    expect(isCorrectPokemonGuess("pickachu", "Pikachu", "pikachu")).toBe(false);
  });
});

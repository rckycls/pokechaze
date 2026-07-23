import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuessHints } from "./GuessHints";
import type { PokemonTarget } from "../../state/game-types";

const target: PokemonTarget = {
  id: 94,
  apiName: "gengar",
  displayName: "Gengar",
  artworkUrl: null,
  fallbackSpriteUrl: null,
  shinyArtworkUrl: null,
  generation: "generation-i",
  types: ["ghost", "poison"]
};

describe("GuessHints", () => {
  it("unlocks number, type, and generation across the first three wrong guesses", () => {
    const { rerender } = render(<GuessHints target={target} wrongGuessCount={0} />);
    expect(screen.getAllByText("Locked")).toHaveLength(3);

    rerender(<GuessHints target={target} wrongGuessCount={1} />);
    expect(screen.getByText("#0094")).toBeInTheDocument();

    rerender(<GuessHints target={target} wrongGuessCount={2} />);
    expect(screen.getByText("Ghost / Poison")).toBeInTheDocument();

    rerender(<GuessHints target={target} wrongGuessCount={3} />);
    expect(screen.getByText("Gen I")).toBeInTheDocument();
  });
});

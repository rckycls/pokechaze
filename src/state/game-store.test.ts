import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "./game-store";
import { initialGameState, type PokemonTarget } from "./game-types";

const target: PokemonTarget = {
  id: 133,
  apiName: "eevee",
  displayName: "Eevee",
  artworkUrl: null,
  fallbackSpriteUrl: null,
  shinyArtworkUrl: null,
  generation: "generation-i",
  types: ["normal"]
};

describe("game store", () => {
  beforeEach(() => {
    localStorage.clear();
    useGameStore.setState({ game: initialGameState(), preferences: useGameStore.getState().preferences, history: [] });
  });

  it("prevents duplicate guesses from consuming hints", () => {
    useGameStore.getState().beginShuffle(target);
    useGameStore.getState().enterGuessing();
    useGameStore.getState().submitGuess("Mew");
    const first = useGameStore.getState().game.guess;
    useGameStore.getState().submitGuess("mew");
    const second = useGameStore.getState().game.guess;
    expect(second.wrongGuessCount).toBe(first.wrongGuessCount);
    expect(second.revealedCharacterIndexes).toEqual(first.revealedCharacterIndexes);
  });

  it("detects correct guesses", () => {
    useGameStore.getState().beginShuffle(target);
    useGameStore.getState().enterGuessing();
    useGameStore.getState().submitGuess("Eevee");
    expect(useGameStore.getState().game.phase).toBe("revealed");
    expect(useGameStore.getState().game.guess.revealMethod).toBe("guessed");
  });

  it("keeps pack counter nonnegative", () => {
    useGameStore.getState().beginShuffle(target);
    useGameStore.getState().revealTarget("manual");
    useGameStore.getState().beginPackChase();
    useGameStore.getState().undoPack();
    expect(useGameStore.getState().game.chase.packsOpened).toBe(0);
  });

  it("rolls a pack goal between 10 and 40 and caps pack progress", () => {
    useGameStore.getState().beginShuffle(target);
    useGameStore.getState().revealTarget("manual");
    useGameStore.getState().beginPackChase();
    expect(useGameStore.getState().game.chase.packGoal).toBeNull();
    expect(useGameStore.getState().game.chase.startedAt).toBeNull();
    useGameStore.getState().startTimer();
    expect(useGameStore.getState().game.chase.startedAt).toEqual(expect.any(Number));
    useGameStore.getState().addPack();
    expect(useGameStore.getState().game.chase.packsOpened).toBe(0);
    useGameStore.getState().randomizePackGoal();
    expect(useGameStore.getState().game.chase.packGoal).toBe(10);
    for (let index = 0; index < 20; index += 1) {
      useGameStore.getState().addPack();
    }
    expect(useGameStore.getState().game.chase.packsOpened).toBe(10);
  });
});

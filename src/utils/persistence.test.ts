import { describe, expect, it } from "vitest";
import { validatePersistedState } from "./persistence";
import { initialGameState } from "../state/game-types";

describe("persistence validation", () => {
  it("accepts versioned persisted state", () => {
    const valid = validatePersistedState({ version: 1, game: initialGameState(), preferences: {}, history: [] });
    expect(valid?.version).toBe(1);
  });

  it("discards incompatible state", () => {
    expect(validatePersistedState({ version: 999 })).toBeNull();
  });
});

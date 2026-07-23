import {
  DEFAULT_PREFERENCES,
  type ChaseSession,
  type GameState,
  type PersistedState,
  type UserPreferences,
  initialGameState
} from "../state/game-types";

export const STORAGE_VERSION = 1;

export function validatePersistedState(value: unknown): PersistedState | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<PersistedState>;
  if (candidate.version !== STORAGE_VERSION) return null;
  if (!candidate.game || !candidate.preferences || !Array.isArray(candidate.history)) return null;

  return {
    version: STORAGE_VERSION,
    game: sanitizeGame(candidate.game),
    preferences: { ...DEFAULT_PREFERENCES, ...candidate.preferences },
    history: candidate.history.filter(isSession)
  };
}

function sanitizeGame(value: unknown): GameState {
  const base = initialGameState();
  if (!value || typeof value !== "object") return base;
  const game = value as Partial<GameState>;
  return {
    ...base,
    ...game,
    setup: { ...base.setup, ...game.setup },
    guess: { ...base.guess, ...game.guess },
    chase: { ...base.chase, ...game.chase },
    usedPokemonIds: Array.isArray(game.usedPokemonIds) ? game.usedPokemonIds.filter((id) => typeof id === "number") : []
  };
}

function isSession(value: unknown): value is ChaseSession {
  return Boolean(value && typeof value === "object" && typeof (value as ChaseSession).pokemonName === "string");
}

export function safeReadPersistedState(storage: Storage = localStorage): PersistedState | null {
  try {
    const raw = storage.getItem("pokechaze-state");
    return raw ? validatePersistedState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function safeWritePersistedState(state: PersistedState, storage: Storage = localStorage): void {
  try {
    storage.setItem("pokechaze-state", JSON.stringify(state));
  } catch {
    // Storage can fail in private browsing or quota exhaustion; gameplay continues in memory.
  }
}

export function sanitizePreferences(value: Partial<UserPreferences>): UserPreferences {
  return { ...DEFAULT_PREFERENCES, ...value };
}

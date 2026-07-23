import { create } from "zustand";
import {
  DEFAULT_PREFERENCES,
  type ArtworkMode,
  type ChaseSession,
  type Difficulty,
  type GamePhase,
  type GameState,
  type PokemonTarget,
  type SetupOptions,
  type UserPreferences,
  emptyChaseState,
  emptyGuessState,
  initialGameState
} from "./game-types";
import { canonicalPokemonGuess, isCorrectPokemonGuess } from "../utils/guess-normalization";
import { getInitialRevealedIndexes, isNameFullyVisible, revealRandomLetter, shouldRevealHint } from "../utils/letter-reveal";
import { elapsedFromTimestamps } from "../utils/time";
import { STORAGE_VERSION, safeReadPersistedState, safeWritePersistedState } from "../utils/persistence";
import { randomIntegerBetween } from "../utils/random";

type GameStore = {
  game: GameState;
  preferences: UserPreferences;
  history: ChaseSession[];
  setSetupOption: <K extends keyof SetupOptions>(key: K, value: SetupOptions[K]) => void;
  setPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  setPhase: (phase: GamePhase) => void;
  setError: (message: string | null) => void;
  startLoading: () => void;
  beginShuffle: (target: PokemonTarget) => void;
  enterGuessing: () => void;
  submitGuess: (guess: string) => void;
  revealTarget: (method: "manual" | "skipped") => void;
  beginPackChase: () => void;
  randomizePackGoal: () => void;
  addPack: () => void;
  undoPack: () => void;
  startTimer: () => void;
  resetTimer: () => void;
  completeChase: () => void;
  endChase: () => void;
  resetCurrentGame: () => void;
  startAnotherChase: () => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
};

function createSession(game: GameState, outcome: "pulled" | "ended"): ChaseSession | null {
  if (!game.target) return null;
  const completedAt = game.chase.completedAt ?? Date.now();
  const startedAt = game.chase.startedAt ?? completedAt;
  const revealMethod = game.guess.revealMethod ?? (game.guess.correctlyGuessed ? "guessed" : "manual");

  return {
    id: `${game.target.id}-${completedAt}`,
    pokemonId: game.target.id,
    pokemonName: game.target.displayName,
    artworkUrl: game.target.artworkUrl ?? game.target.fallbackSpriteUrl,
    generation: game.target.generation,
    types: game.target.types,
    difficulty: game.setup.difficulty,
    guesses: game.guess.guesses,
    wrongGuessCount: game.guess.wrongGuessCount,
    revealMethod,
    packsOpened: game.chase.packsOpened,
    packGoal: game.chase.packGoal,
    startedAt: new Date(startedAt).toISOString(),
    completedAt: new Date(completedAt).toISOString(),
    elapsedSeconds: elapsedFromTimestamps(startedAt, completedAt),
    outcome
  };
}

function persist(state: Pick<GameStore, "game" | "preferences" | "history">) {
  safeWritePersistedState({
    version: STORAGE_VERSION,
    game: state.game,
    preferences: state.preferences,
    history: state.history
  });
}

const persisted = typeof localStorage !== "undefined" ? safeReadPersistedState() : null;

export const useGameStore = create<GameStore>((set, get) => ({
  game: persisted?.game ?? initialGameState(),
  preferences: persisted?.preferences ?? DEFAULT_PREFERENCES,
  history: persisted?.history ?? [],

  setSetupOption: (key, value) =>
    set((state) => {
      const next = { ...state, game: { ...state.game, setup: { ...state.game.setup, [key]: value } } };
      persist(next);
      return next;
    }),

  setPreference: (key, value) =>
    set((state) => {
      const next = { ...state, preferences: { ...state.preferences, [key]: value } };
      persist(next);
      return next;
    }),

  setPhase: (phase) =>
    set((state) => {
      const next = { ...state, game: { ...state.game, phase } };
      persist(next);
      return next;
    }),

  setError: (message) =>
    set((state) => {
      const next = { ...state, game: { ...state.game, phase: message ? "error" : state.game.phase, error: message } };
      persist(next);
      return next;
    }),

  startLoading: () =>
    set((state) => {
      const next = { ...state, game: { ...state.game, phase: "loading-target" as const, feedback: "", error: null } };
      persist(next);
      return next;
    }),

  beginShuffle: (target) =>
    set((state) => {
      const revealedCharacterIndexes = getInitialRevealedIndexes(target.displayName, state.game.setup.difficulty);
      const usedPokemonIds = state.game.usedPokemonIds.includes(target.id) ? state.game.usedPokemonIds : [...state.game.usedPokemonIds, target.id];
      const next = {
        ...state,
        game: {
          ...state.game,
          phase: "shuffling" as const,
          target,
          guess: { ...emptyGuessState(), revealedCharacterIndexes },
          chase: emptyChaseState(),
          usedPokemonIds,
          targetStartedAt: new Date().toISOString(),
          feedback: "Choosing your next chase..."
        }
      };
      persist(next);
      return next;
    }),

  enterGuessing: () =>
    set((state) => {
      const next = { ...state, game: { ...state.game, phase: "guessing" as const, feedback: "Who is that Pokemon?" } };
      persist(next);
      return next;
    }),

  submitGuess: (rawGuess) =>
    set((state) => {
      const target = state.game.target;
      const trimmed = rawGuess.trim();
      if (!target || !trimmed || state.game.phase !== "guessing") return state;

      const normalized = canonicalPokemonGuess(trimmed);
      if (state.game.guess.normalizedGuesses.includes(normalized)) {
        const next = { ...state, game: { ...state.game, feedback: "You already guessed that Pokemon." } };
        persist(next);
        return next;
      }

      if (isCorrectPokemonGuess(trimmed, target.displayName, target.apiName)) {
        const allVisible = target.displayName.split("").map((_, index) => index);
        const next = {
          ...state,
          game: {
            ...state.game,
            phase: "revealed" as const,
            guess: {
              ...state.game.guess,
              guesses: [...state.game.guess.guesses, trimmed],
              normalizedGuesses: [...state.game.guess.normalizedGuesses, normalized],
              correctlyGuessed: true,
              revealedCharacterIndexes: allVisible,
              revealMethod: "guessed" as const
            },
            feedback: "Correct! Begin the pack chase when you are ready."
          }
        };
        persist(next);
        return next;
      }

      const wrongGuessCount = state.game.guess.wrongGuessCount + 1;
      let revealedCharacterIndexes = state.game.guess.revealedCharacterIndexes;
      if (shouldRevealHint(state.game.setup.difficulty, wrongGuessCount)) {
        revealedCharacterIndexes = revealRandomLetter(target.displayName, revealedCharacterIndexes);
      }
      const fullyVisible = isNameFullyVisible(target.displayName, revealedCharacterIndexes);
      const next = {
        ...state,
        game: {
          ...state.game,
          phase: fullyVisible ? ("revealed" as const) : state.game.phase,
          guess: {
            ...state.game.guess,
            guesses: [...state.game.guess.guesses, trimmed],
            normalizedGuesses: [...state.game.guess.normalizedGuesses, normalized],
            wrongGuessCount,
            revealedCharacterIndexes,
            revealMethod: fullyVisible ? ("manual" as const) : state.game.guess.revealMethod
          },
          feedback: fullyVisible ? "The name is fully visible. Time to reveal the target." : "Not quite. A new hint may be on the board."
        }
      };
      persist(next);
      return next;
    }),

  revealTarget: (method) =>
    set((state) => {
      const target = state.game.target;
      if (!target) return state;
      const next = {
        ...state,
        game: {
          ...state.game,
          phase: "revealed" as const,
          guess: {
            ...state.game.guess,
            revealMethod: method,
            revealedCharacterIndexes: target.displayName.split("").map((_, index) => index)
          },
          feedback: method === "skipped" ? "Skipped straight to the pack chase reveal." : "The target has been revealed."
        }
      };
      persist(next);
      return next;
    }),

  beginPackChase: () =>
    set((state) => {
      const next = {
        ...state,
        game: {
          ...state.game,
          phase: "chasing" as const,
          chase: { ...state.game.chase, completedAt: null, outcome: "active" as const },
          feedback: "Pack chase started. Randomize the pack target and start the timer when you are ready."
        }
      };
      persist(next);
      return next;
    }),

  randomizePackGoal: () =>
    set((state) => {
      const packGoal = randomIntegerBetween(10, 40);
      const next = {
        ...state,
        game: {
          ...state.game,
          chase: { ...state.game.chase, packGoal, packsOpened: Math.min(state.game.chase.packsOpened, packGoal) },
          feedback: `Pack target randomized: open up to ${packGoal} packs.`
        }
      };
      persist(next);
      return next;
    }),

  addPack: () =>
    set((state) => {
      const packGoal = state.game.chase.packGoal;
      if (packGoal === null) {
        const next = { ...state, game: { ...state.game, feedback: "Randomize the pack target before opening packs." } };
        persist(next);
        return next;
      }
      const packsOpened = packGoal === null ? state.game.chase.packsOpened + 1 : Math.min(packGoal, state.game.chase.packsOpened + 1);
      const reachedGoal = packGoal !== null && packsOpened >= packGoal;
      const next = {
        ...state,
        game: {
          ...state.game,
          chase: { ...state.game.chase, packsOpened },
          feedback: reachedGoal ? "Pack target reached. Mark the chase complete when the pull lands." : `Pack ${packsOpened}${packGoal ? ` of ${packGoal}` : ""} opened.`
        }
      };
      persist(next);
      return next;
    }),

  undoPack: () =>
    set((state) => {
      const next = {
        ...state,
        game: { ...state.game, chase: { ...state.game.chase, packsOpened: Math.max(0, state.game.chase.packsOpened - 1) }, feedback: "Pack count adjusted." }
      };
      persist(next);
      return next;
    }),

  startTimer: () =>
    set((state) => {
      if (state.game.chase.startedAt) return state;
      const next = { ...state, game: { ...state.game, chase: { ...state.game.chase, startedAt: Date.now(), completedAt: null }, feedback: "Timer started." } };
      persist(next);
      return next;
    }),

  resetTimer: () =>
    set((state) => {
      const next = { ...state, game: { ...state.game, chase: { ...state.game.chase, startedAt: Date.now(), completedAt: null }, feedback: "Timer reset." } };
      persist(next);
      return next;
    }),

  completeChase: () =>
    set((state) => {
      const completedAt = Date.now();
      const game = { ...state.game, phase: "completed" as const, chase: { ...state.game.chase, completedAt, outcome: "pulled" as const }, feedback: "Chase complete!" };
      const session = createSession(game, "pulled");
      const next = { ...state, game, history: session ? [session, ...state.history] : state.history };
      persist(next);
      return next;
    }),

  endChase: () =>
    set((state) => {
      const completedAt = Date.now();
      const game = { ...state.game, phase: "completed" as const, chase: { ...state.game.chase, completedAt, outcome: "ended" as const }, feedback: "Chase ended." };
      const session = createSession(game, "ended");
      const next = { ...state, game, history: session ? [session, ...state.history] : state.history };
      persist(next);
      return next;
    }),

  resetCurrentGame: () =>
    set((state) => {
      const next = { ...state, game: initialGameState() };
      persist(next);
      return next;
    }),

  startAnotherChase: () =>
    set((state) => {
      const next = { ...state, game: { ...initialGameState(), setup: state.game.setup, usedPokemonIds: state.game.usedPokemonIds } };
      persist(next);
      return next;
    }),

  deleteHistoryItem: (id) =>
    set((state) => {
      const next = { ...state, history: state.history.filter((session) => session.id !== id) };
      persist(next);
      return next;
    }),

  clearHistory: () =>
    set((state) => {
      const next = { ...state, history: [] };
      persist(next);
      return next;
    })
}));

export type { ArtworkMode, Difficulty };

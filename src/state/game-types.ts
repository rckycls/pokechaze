export type GamePhase =
  | "setup"
  | "loading-target"
  | "shuffling"
  | "guessing"
  | "revealed"
  | "chasing"
  | "completed"
  | "error";

export type Difficulty = "easy" | "normal" | "hard";
export type ArtworkMode = "standard" | "shiny" | "random";
export type RevealMethod = "guessed" | "manual" | "skipped";
export type HuntOutcome = "pulled" | "ended" | "active";

export type SetupOptions = {
  generation: string;
  type: string;
  difficulty: Difficulty;
  artworkMode: ArtworkMode;
};

export type UserPreferences = {
  muted: boolean;
  reducedMotion: boolean;
  pauseTimerWhenHidden: boolean;
};

export type PokemonTarget = {
  id: number;
  apiName: string;
  displayName: string;
  artworkUrl: string | null;
  fallbackSpriteUrl: string | null;
  shinyArtworkUrl: string | null;
  generation: string;
  types: string[];
};

export type GuessState = {
  guesses: string[];
  normalizedGuesses: string[];
  wrongGuessCount: number;
  revealedCharacterIndexes: number[];
  correctlyGuessed: boolean;
  revealMethod: RevealMethod | null;
};

export type ChaseState = {
  packsOpened: number;
  packGoal: number | null;
  startedAt: number | null;
  completedAt: number | null;
  elapsedAtPause: number;
  outcome: HuntOutcome;
};

export type ChaseSession = {
  id: string;
  pokemonId: number;
  pokemonName: string;
  artworkUrl: string | null;
  generation: string;
  types: string[];
  difficulty: Difficulty;
  guesses: string[];
  wrongGuessCount: number;
  revealMethod: RevealMethod;
  packsOpened: number;
  packGoal: number | null;
  startedAt: string;
  completedAt: string | null;
  elapsedSeconds: number;
  outcome: "pulled" | "ended";
};

export type GameState = {
  phase: GamePhase;
  setup: SetupOptions;
  target: PokemonTarget | null;
  guess: GuessState;
  chase: ChaseState;
  usedPokemonIds: number[];
  feedback: string;
  error: string | null;
  targetStartedAt: string | null;
};

export type PersistedState = {
  version: 1;
  game: GameState;
  preferences: UserPreferences;
  history: ChaseSession[];
};

export const GENERATION_OPTIONS = [
  "all",
  "generation-i",
  "generation-ii",
  "generation-iii",
  "generation-iv",
  "generation-v",
  "generation-vi",
  "generation-vii",
  "generation-viii",
  "generation-ix"
] as const;

export const TYPE_OPTIONS = [
  "any",
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy"
] as const;

export const DEFAULT_SETUP: SetupOptions = {
  generation: "all",
  type: "any",
  difficulty: "normal",
  artworkMode: "standard"
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  muted: true,
  reducedMotion: false,
  pauseTimerWhenHidden: false
};

export const emptyGuessState = (): GuessState => ({
  guesses: [],
  normalizedGuesses: [],
  wrongGuessCount: 0,
  revealedCharacterIndexes: [],
  correctlyGuessed: false,
  revealMethod: null
});

export const emptyChaseState = (): ChaseState => ({
  packsOpened: 0,
  packGoal: null,
  startedAt: null,
  completedAt: null,
  elapsedAtPause: 0,
  outcome: "active"
});

export const initialGameState = (): GameState => ({
  phase: "setup",
  setup: DEFAULT_SETUP,
  target: null,
  guess: emptyGuessState(),
  chase: emptyChaseState(),
  usedPokemonIds: [],
  feedback: "",
  error: null,
  targetStartedAt: null
});

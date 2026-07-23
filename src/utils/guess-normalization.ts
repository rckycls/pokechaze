import { DISPLAY_NAME_ALIASES } from "./pokemon-display-name";

const NORMALIZED_ALIAS_MAP = new Map<string, string>(
  Object.entries(DISPLAY_NAME_ALIASES).flatMap(([apiName, displayName]) => {
    const normalizedApi = normalizePokemonName(apiName);
    const normalizedDisplay = normalizePokemonName(displayName);
    return [
      [normalizedApi, normalizedDisplay],
      [normalizedDisplay, normalizedDisplay]
    ];
  })
);

export function normalizePokemonName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/♀/g, "female")
    .replace(/♂/g, "male")
    .replace(/[^a-z0-9]/g, "");
}

export function canonicalPokemonGuess(value: string): string {
  const normalized = normalizePokemonName(value);
  return NORMALIZED_ALIAS_MAP.get(normalized) ?? normalized;
}

export function isCorrectPokemonGuess(guess: string, displayName: string, apiName: string): boolean {
  const normalizedGuess = canonicalPokemonGuess(guess);
  return normalizedGuess === canonicalPokemonGuess(displayName) || normalizedGuess === canonicalPokemonGuess(apiName);
}

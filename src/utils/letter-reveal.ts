import type { Difficulty } from "../state/game-types";
import { chooseRandomItem } from "./random";

const visibleCharacters = new Set([" ", ".", "'", "’", ":", "♀", "♂", "-"]);

export function getInitialRevealedIndexes(name: string, difficulty: Difficulty): number[] {
  const visible = name
    .split("")
    .map((char, index) => (isAlwaysVisible(char) ? index : -1))
    .filter((index) => index >= 0);

  if (difficulty !== "easy") return visible;
  return revealRandomLetter(name, visible);
}

export function isAlwaysVisible(char: string): boolean {
  return visibleCharacters.has(char) || !/[a-z]/i.test(char);
}

export function getHiddenName(name: string, revealedIndexes: readonly number[]): string {
  const visible = new Set(revealedIndexes);
  return name
    .split("")
    .map((char, index) => (visible.has(index) || isAlwaysVisible(char) ? char.toUpperCase() : "_"))
    .join(" ");
}

export function isNameFullyVisible(name: string, revealedIndexes: readonly number[]): boolean {
  const visible = new Set(revealedIndexes);
  return name.split("").every((char, index) => visible.has(index) || isAlwaysVisible(char));
}

export function shouldRevealHint(difficulty: Difficulty, wrongGuessCount: number): boolean {
  if (difficulty === "easy" || difficulty === "normal") return true;
  return wrongGuessCount % 2 === 0;
}

export function revealRandomLetter(name: string, revealedIndexes: readonly number[]): number[] {
  if (isNameFullyVisible(name, revealedIndexes)) return [...revealedIndexes];

  const visible = new Set(revealedIndexes);
  const unrevealedLetters = Array.from(
    new Set(
      name
        .split("")
        .filter((char, index) => !visible.has(index) && /[a-z]/i.test(char))
        .map((char) => char.toLocaleLowerCase())
    )
  );

  if (unrevealedLetters.length === 0) return [...revealedIndexes];
  const chosen = chooseRandomItem(unrevealedLetters);

  return name
    .split("")
    .map((char, index) => (char.toLocaleLowerCase() === chosen || visible.has(index) || isAlwaysVisible(char) ? index : -1))
    .filter((index) => index >= 0);
}

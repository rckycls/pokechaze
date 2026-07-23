import type { PokemonTarget, SetupOptions } from "../state/game-types";

export type ProviderPokemonSummary = {
  id: number;
  apiName: string;
  generation: string;
  types: string[];
};

export type PokemonProvider = {
  getTypes(): Promise<string[]>;
  getEligiblePool(options: SetupOptions): Promise<ProviderPokemonSummary[]>;
  getPokemonTarget(idOrName: number | string, artworkMode: SetupOptions["artworkMode"]): Promise<PokemonTarget>;
};

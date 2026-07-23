import type { PokemonProvider, ProviderPokemonSummary } from "./types";
import { pokeapiFetch } from "./pokeapi-client";
import { mockPokemon } from "./mock-data";
import type { ArtworkMode, PokemonTarget, SetupOptions } from "../state/game-types";
import { toDisplayName } from "../utils/pokemon-display-name";

type NamedResource = { name: string; url: string };
type PokemonResponse = {
  id: number;
  name: string;
  types: { type: NamedResource }[];
  species: NamedResource;
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null; front_shiny: string | null };
      home?: { front_default: string | null; front_shiny: string | null };
    };
  };
};
type SpeciesResponse = {
  generation: NamedResource;
  varieties: { is_default: boolean; pokemon: NamedResource }[];
};
type GenerationResponse = { pokemon_species: NamedResource[] };
type TypeResponse = { pokemon: { pokemon: NamedResource }[] };

const baseSpeciesPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const confusingFormTerms = ["mega", "gmax", "totem", "alola", "galar", "hisui", "paldea", "therian", "origin", "primal"];

function idFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

function isSuitableBaseName(name: string): boolean {
  return baseSpeciesPattern.test(name) && !confusingFormTerms.some((term) => name.includes(`-${term}`));
}

function pickArtwork(pokemon: PokemonResponse, mode: ArtworkMode): { artworkUrl: string | null; shinyArtworkUrl: string | null; fallbackSpriteUrl: string | null } {
  const official = pokemon.sprites.other?.["official-artwork"];
  const home = pokemon.sprites.other?.home;
  const standard = official?.front_default ?? home?.front_default ?? pokemon.sprites.front_default ?? null;
  const shiny = official?.front_shiny ?? home?.front_shiny ?? pokemon.sprites.front_shiny ?? null;
  const useShiny = mode === "shiny" || (mode === "random" && Math.random() > 0.5);
  return {
    artworkUrl: useShiny ? shiny ?? standard : standard,
    shinyArtworkUrl: shiny,
    fallbackSpriteUrl: pokemon.sprites.front_default
  };
}

async function targetFromPokemon(pokemon: PokemonResponse, mode: ArtworkMode): Promise<PokemonTarget> {
  const species = await pokeapiFetch<SpeciesResponse>(`pokemon-species/${pokemon.species.name}`);
  const artwork = pickArtwork(pokemon, mode);

  return {
    id: pokemon.id,
    apiName: pokemon.name,
    displayName: toDisplayName(pokemon.name),
    generation: species.generation.name,
    types: pokemon.types.map((entry) => entry.type.name),
    ...artwork
  };
}

export const pokeApiProvider: PokemonProvider = {
  async getTypes() {
    try {
      const result = await pokeapiFetch<{ results: NamedResource[] }>("type");
      return result.results.map((type) => type.name).filter((type) => !["unknown", "shadow"].includes(type));
    } catch {
      return Array.from(new Set(mockPokemon.flatMap((pokemon) => pokemon.types)));
    }
  },

  async getEligiblePool(options: SetupOptions) {
    try {
      const generationNames =
        options.generation === "all"
          ? ["generation-i", "generation-ii", "generation-iii", "generation-iv", "generation-v", "generation-vi", "generation-vii", "generation-viii", "generation-ix"]
          : [options.generation];

      const generationPools = await Promise.all(
        generationNames.map(async (generation) => {
          const data = await pokeapiFetch<GenerationResponse>(`generation/${generation}`);
          return data.pokemon_species
            .map((species) => ({ id: idFromUrl(species.url), apiName: species.name, generation, types: [] as string[] }))
            .filter((pokemon) => pokemon.id > 0 && isSuitableBaseName(pokemon.apiName));
        })
      );

      let pool = generationPools.flat();
      if (options.type !== "any") {
        const typed = await pokeapiFetch<TypeResponse>(`type/${options.type}`);
        const typedNames = new Set(typed.pokemon.map((entry) => entry.pokemon.name));
        pool = pool.filter((pokemon) => typedNames.has(pokemon.apiName));
      }

      return pool;
    } catch {
      return mockPokemon
        .filter((pokemon) => options.generation === "all" || pokemon.generation === options.generation)
        .filter((pokemon) => options.type === "any" || pokemon.types.includes(options.type))
        .map<ProviderPokemonSummary>((pokemon) => ({
          id: pokemon.id,
          apiName: pokemon.apiName,
          generation: pokemon.generation,
          types: pokemon.types
        }));
    }
  },

  async getPokemonTarget(idOrName: number | string, artworkMode: ArtworkMode) {
    try {
      const pokemon = await pokeapiFetch<PokemonResponse>(`pokemon/${idOrName}`);
      return targetFromPokemon(pokemon, artworkMode);
    } catch {
      const fallback = mockPokemon.find((pokemon) => pokemon.id === Number(idOrName) || pokemon.apiName === idOrName);
      if (!fallback) throw new Error("Unable to load Pokemon target.");
      return fallback;
    }
  }
};

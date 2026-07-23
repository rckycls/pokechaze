import { useQuery, useQueryClient } from "@tanstack/react-query";
import { pokeApiProvider } from "../api/pokemon-provider";
import type { ProviderPokemonSummary } from "../api/types";
import type { SetupOptions } from "../state/game-types";
import { chooseRandomItem } from "../utils/random";

export function usePokemonTypes() {
  return useQuery({
    queryKey: ["pokemon-types"],
    queryFn: () => pokeApiProvider.getTypes(),
    staleTime: 1000 * 60 * 60 * 24
  });
}

export function useEligiblePool(options: SetupOptions) {
  return useQuery({
    queryKey: ["eligible-pool", options.generation, options.type],
    queryFn: () => pokeApiProvider.getEligiblePool(options),
    staleTime: 1000 * 60 * 30
  });
}

export function useTargetChooser(options: SetupOptions, usedPokemonIds: readonly number[]) {
  const queryClient = useQueryClient();

  return async (pool: readonly ProviderPokemonSummary[]) => {
    if (pool.length === 0) throw new Error("No Pokemon match those filters.");

    let available = pool.filter((pokemon) => !usedPokemonIds.includes(pokemon.id));
    if (available.length === 0) {
      available = [...pool];
    }

    const chosen = chooseRandomItem(available);
    return queryClient.fetchQuery({
      queryKey: ["pokemon-target", chosen.id, options.artworkMode],
      queryFn: () => pokeApiProvider.getPokemonTarget(chosen.id, options.artworkMode),
      staleTime: 1000 * 60 * 60
    });
  };
}

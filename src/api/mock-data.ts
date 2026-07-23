import type { PokemonTarget } from "../state/game-types";

export const mockPokemon: PokemonTarget[] = [
  {
    id: 25,
    apiName: "pikachu",
    displayName: "Pikachu",
    artworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
    fallbackSpriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    shinyArtworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png",
    generation: "generation-i",
    types: ["electric"]
  },
  {
    id: 94,
    apiName: "gengar",
    displayName: "Gengar",
    artworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png",
    fallbackSpriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/94.png",
    shinyArtworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/94.png",
    generation: "generation-i",
    types: ["ghost", "poison"]
  },
  {
    id: 133,
    apiName: "eevee",
    displayName: "Eevee",
    artworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png",
    fallbackSpriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png",
    shinyArtworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/133.png",
    generation: "generation-i",
    types: ["normal"]
  },
  {
    id: 439,
    apiName: "mime-jr",
    displayName: "Mime Jr.",
    artworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/439.png",
    fallbackSpriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/439.png",
    shinyArtworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/439.png",
    generation: "generation-iv",
    types: ["psychic", "fairy"]
  },
  {
    id: 772,
    apiName: "type-null",
    displayName: "Type: Null",
    artworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/772.png",
    fallbackSpriteUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/772.png",
    shinyArtworkUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/772.png",
    generation: "generation-vii",
    types: ["normal"]
  }
];

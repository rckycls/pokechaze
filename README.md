# Pokechaze

**Guess the Pokemon. Chase the pull.**

Pokechaze is a Pokemon pack-opening challenge app. The app chooses an eligible Pokemon, hides it as a silhouette, reveals letters after incorrect guesses, then tracks the pack chase until the target card is pulled.

Pokechaze is an unofficial fan-made project and is not affiliated with or endorsed by Nintendo, The Pokemon Company, Game Freak, or Creatures Inc.

## Gameplay Loop

1. Configure generation, type, difficulty, artwork mode, sound, and reduced motion.
2. Start a suspense shuffle.
3. Guess the silhouetted Pokemon.
4. Reveal letters after wrong guesses according to difficulty.
5. Reveal the Pokemon by correct guess, manual reveal, or skip.
6. Begin the pack chase, then click the randomizer to roll a max pack target from 10 to 40.
7. Open packs toward that generated cap, track elapsed time, and mark the pull successful or end the hunt.
8. Review local session history and export JSON or CSV summaries.

## Development

```bash
npm install
npm run dev
npm test
npm run build
```

The dev server runs with Vite as a true single-page React app.

## Stack

- React, Vite, and TypeScript
- Tailwind CSS with custom CSS variables
- TanStack Query for PokeAPI caching
- Zustand for typed game state and local persistence
- Vitest and React Testing Library

## Data Sources

PokeAPI is used for Pokemon names, Pokedex IDs, generations, types, species data, official artwork, home artwork, normal sprites, and shiny sprites. Artwork falls back in this order:

1. Official artwork
2. Home artwork
3. Default front sprite
4. Local CSS placeholder silhouette

The provider layer lives in `src/api/` and is shaped so TCGdex can be added later without rewriting the game state model.

## Local Storage

Pokechaze stores active game state, preferences, and session history in `localStorage` under a versioned schema. Incompatible or corrupted saved data is safely discarded. The active target, guesses, revealed letters, pack count, timer timestamps, preferences, and history survive refreshes when storage is available.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| Space | Start shuffle from setup |
| Enter | Submit guess while the input is focused |
| R | Reveal Pokemon |
| S | Skip guessing |
| P | Add one opened pack |
| U | Undo one opened pack |
| C | Mark target as pulled |
| N | Start a new chase |
| M | Toggle mute |
| Escape | Close dialogs and panels |

Global shortcuts are ignored while typing in inputs, textareas, editable elements, or selects.

## Accessibility

The app uses semantic controls, visible focus states, aria-live feedback, accessible dialogs, high-contrast text, keyboard operation, and reduced-motion support. Before reveal, the mystery image uses generic accessible text so the answer is not exposed by alt text.

## Reduced Motion And Sound

Reduced motion swaps rapid shuffle movement for a short transition and disables decorative motion through CSS. Sound is muted by default and uses tiny generated oscillator cues only after user interaction; no music or copyrighted audio files are included.

## Known Limitations

- The MVP prefers base species and filters out obvious alternate-form terms, but some edge cases may still depend on PokeAPI naming.
- Card-set-specific validation is not implemented yet.
- Offline target selection requires previously cached data or the mock fallback pool.

## Future TCGdex Plan

The provider boundary can support a future card-set mode:

1. Fetch selected TCGdex set cards.
2. Extract eligible Pokemon species.
3. Apply rarity or exact-card filters.
4. Choose only targets verified to appear in the selected set.
5. Keep the existing silhouette, guessing, chase, history, and persistence flow unchanged.

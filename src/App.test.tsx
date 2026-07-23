import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { mockPokemon } from "./api/mock-data";
import { pokeApiProvider } from "./api/pokemon-provider";
import { useGameStore } from "./state/game-store";
import { initialGameState } from "./state/game-types";

vi.mock("./api/pokemon-provider", async () => {
  const actual = await vi.importActual<typeof import("./api/pokemon-provider")>("./api/pokemon-provider");
  return {
    ...actual,
    pokeApiProvider: {
      getTypes: vi.fn(async () => ["normal", "electric", "ghost"]),
      getEligiblePool: vi.fn(async () => mockPokemon.map((pokemon) => ({ id: pokemon.id, apiName: pokemon.apiName, generation: pokemon.generation, types: pokemon.types }))),
      getPokemonTarget: vi.fn(async () => mockPokemon[2])
    }
  };
});

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  );
}

describe("App flows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useGameStore.setState({ game: initialGameState(), preferences: { muted: true, reducedMotion: true, pauseTimerWhenHidden: false }, history: [] });
  });

  it("submits a correct guess and starts the pack chase", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole("button", { name: /start chase/i }));
    await screen.findByText(/who's that pokemon/i, undefined, { timeout: 9000 });
    await user.type(screen.getByLabelText(/enter your guess/i), "Eevee");
    await user.click(screen.getByRole("button", { name: /submit guess/i }));
    expect(await screen.findByText("Eevee")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /begin pack chase/i }));
    expect(screen.getByText("Pack target")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /open pack/i })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /randomize pack target/i }));
    await waitFor(() => expect(screen.getByRole("button", { name: /open pack/i })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: /open pack/i }));
    expect(screen.getByText("1")).toBeInTheDocument();
  }, 15000);

  it("prevents duplicate guesses in the UI", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole("button", { name: /start chase/i }));
    await screen.findByText(/who's that pokemon/i, undefined, { timeout: 9000 });
    await user.type(screen.getByLabelText(/enter your guess/i), "Pikachu");
    await user.click(screen.getByRole("button", { name: /submit guess/i }));
    await user.type(screen.getByLabelText(/enter your guess/i), "pikachu");
    await user.click(screen.getByRole("button", { name: /submit guess/i }));
    expect(screen.getByText(/already guessed/i)).toBeInTheDocument();
    expect(useGameStore.getState().game.guess.wrongGuessCount).toBe(1);
    expect(pokeApiProvider.getPokemonTarget).toHaveBeenCalled();
  }, 15000);
});

import { RefreshCw, Trophy } from "lucide-react";
import type { GameState } from "../../state/game-types";
import { MysteryPokemon } from "./MysteryPokemon";

export function RevealScreen({ game, onBeginChase, onChooseAnother }: { game: GameState; onBeginChase: () => void; onChooseAnother: () => void }) {
  if (!game.target) return null;
  const guessed = game.guess.revealMethod === "guessed";

  return (
    <section className="stage-panel reveal-panel">
      <MysteryPokemon target={game.target} revealed />
      <div className="reveal-copy">
        <p className="eyebrow">{guessed ? "Correct!" : "The target is..."}</p>
        <h2>{game.target.displayName}</h2>
        <p>
          {guessed
            ? `Found in ${game.guess.guesses.length} guesses with ${game.guess.wrongGuessCount} wrong.`
            : `Revealed after ${game.guess.guesses.length} guesses.`}
        </p>
        <div className="reveal-actions">
          <button className="primary-button big-action" type="button" onClick={onBeginChase}>
            <Trophy size={20} />
            Begin Pack Chase
          </button>
          <button className="secondary-button big-action" type="button" onClick={onChooseAnother}>
            <RefreshCw size={20} />
            Choose Another
          </button>
        </div>
      </div>
    </section>
  );
}

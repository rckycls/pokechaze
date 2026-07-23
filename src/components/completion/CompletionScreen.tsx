import { RotateCcw, Sparkles } from "lucide-react";
import type { GameState, UserPreferences } from "../../state/game-types";
import { formatElapsed, elapsedFromTimestamps } from "../../utils/time";
import { MysteryPokemon } from "../game/MysteryPokemon";

type Props = {
  game: GameState;
  preferences: UserPreferences;
  onNext: () => void;
};

export function CompletionScreen({ game, preferences, onNext }: Props) {
  if (!game.target) return null;
  const success = game.chase.outcome === "pulled";
  const elapsed = elapsedFromTimestamps(game.chase.startedAt, game.chase.completedAt);

  return (
    <section className="stage-panel completion-panel">
      {!preferences.reducedMotion && success ? <div className="confetti" aria-hidden="true" /> : null}
      <MysteryPokemon target={game.target} revealed />
      <div className="completion-copy">
        <p className="eyebrow">{success ? "Chase complete!" : "Hunt ended"}</p>
        <h2>{game.target.displayName}</h2>
        <dl className="result-grid">
          <div>
            <dt>Packs</dt>
            <dd>
              {game.chase.packsOpened}
              {game.chase.packGoal ? ` / ${game.chase.packGoal}` : ""}
            </dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{formatElapsed(elapsed)}</dd>
          </div>
          <div>
            <dt>Guess result</dt>
            <dd>{game.guess.revealMethod === "guessed" ? `${game.guess.guesses.length} attempts` : game.guess.revealMethod ?? "manual"}</dd>
          </div>
        </dl>
        <button className="primary-button big-action" type="button" onClick={onNext}>
          {success ? <Sparkles size={20} /> : <RotateCcw size={20} />}
          Start Another Chase
        </button>
      </div>
    </section>
  );
}

import { Ban, CheckCircle2 } from "lucide-react";
import type { GameState } from "../../state/game-types";
import { generationLabel } from "../../utils/pokemon-display-name";
import { MysteryPokemon } from "../game/MysteryPokemon";
import { ChaseTimer } from "./ChaseTimer";
import { PackCounter } from "./PackCounter";

type Props = {
  game: GameState;
  onAdd: () => void;
  onUndo: () => void;
  onRandomizePackGoal: () => void;
  onPulled: () => void;
  onEnd: () => void;
  onStartTimer: () => void;
  onResetTimer: () => void;
};

export function ChaseControls({ game, onAdd, onUndo, onRandomizePackGoal, onPulled, onEnd, onStartTimer, onResetTimer }: Props) {
  if (!game.target) return null;

  return (
    <section className="stage-panel chase-panel">
      <div className="target-summary">
        <MysteryPokemon target={game.target} revealed />
        <div className="target-details">
          <p className="eyebrow">Pack chase</p>
          <h2>{game.target.displayName}</h2>
          <p className="target-generation">{generationLabel(game.target.generation)}</p>
          <div className="type-row">
            {game.target.types.map((type) => (
              <span key={type} className="type-badge">
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="chase-dashboard">
        <PackCounter packsOpened={game.chase.packsOpened} packGoal={game.chase.packGoal} onRandomize={onRandomizePackGoal} onAdd={onAdd} onUndo={onUndo} />
        <ChaseTimer startedAt={game.chase.startedAt} completedAt={game.chase.completedAt} active={game.phase === "chasing"} onStart={onStartTimer} onReset={onResetTimer} />
      </div>
      <div className="action-bar">
        <button className="success-button" type="button" onClick={onPulled}>
          <CheckCircle2 size={20} />
          Pulled It!
        </button>
        <button className="danger-button" type="button" onClick={onEnd}>
          <Ban size={20} />
          End Hunt
        </button>
      </div>
    </section>
  );
}

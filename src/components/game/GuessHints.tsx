import { Hash, Layers, Sparkle } from "lucide-react";
import type { PokemonTarget } from "../../state/game-types";

type Props = {
  target: PokemonTarget;
  wrongGuessCount: number;
};

function formatPokemonNumber(id: number) {
  return `#${String(id).padStart(4, "0")}`;
}

const generationShortLabels: Record<string, string> = {
  "generation-i": "Gen I",
  "generation-ii": "Gen II",
  "generation-iii": "Gen III",
  "generation-iv": "Gen IV",
  "generation-v": "Gen V",
  "generation-vi": "Gen VI",
  "generation-vii": "Gen VII",
  "generation-viii": "Gen VIII",
  "generation-ix": "Gen IX"
};

function shortGenerationLabel(generation: string) {
  return generationShortLabels[generation] ?? generation.replace("generation-", "Gen ").toUpperCase();
}

export function GuessHints({ target, wrongGuessCount }: Props) {
  const hints = [
    {
      label: "Number",
      value: formatPokemonNumber(target.id),
      unlocked: wrongGuessCount >= 1,
      icon: <Hash size={16} />
    },
    {
      label: "Type",
      value: target.types.map((type) => type[0].toUpperCase() + type.slice(1)).join(" / "),
      unlocked: wrongGuessCount >= 2,
      icon: <Sparkle size={16} />
    },
    {
      label: "Generation",
      value: shortGenerationLabel(target.generation),
      unlocked: wrongGuessCount >= 3,
      icon: <Layers size={16} />
    }
  ];

  return (
    <section className="hint-strip" aria-label="Progressive hints">
      {hints.map((hint) => (
        <div className={hint.unlocked ? "hint-pill unlocked" : "hint-pill"} key={hint.label}>
          <span className="hint-icon" aria-hidden="true">
            {hint.icon}
          </span>
          <span className="hint-text">
            <small>{hint.label}</small>
            <strong>{hint.unlocked ? hint.value : "Locked"}</strong>
          </span>
        </div>
      ))}
    </section>
  );
}

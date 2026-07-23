import { useState } from "react";
import type { PokemonTarget } from "../../state/game-types";

type Props = {
  target: PokemonTarget;
  revealed: boolean;
  shuffling?: boolean;
};

export function MysteryPokemon({ target, revealed, shuffling = false }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = imageFailed ? target.fallbackSpriteUrl : target.artworkUrl ?? target.fallbackSpriteUrl;

  return (
    <div className="artwork-frame">
      {src ? (
        <img
          className={revealed ? "pokemon-artwork" : "pokemon-artwork pokemon-silhouette"}
          src={src}
          alt={revealed ? `${target.displayName} artwork` : "Mystery Pokemon silhouette"}
          draggable={false}
          onContextMenu={(event) => event.preventDefault()}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className={revealed ? "placeholder-mon revealed" : "placeholder-mon"} aria-label={revealed ? target.displayName : "Mystery Pokemon silhouette"} />
      )}
      {shuffling ? <div className="shuffle-ring" aria-hidden="true" /> : null}
    </div>
  );
}

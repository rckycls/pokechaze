import { useEffect, useState } from "react";
import type { PokemonTarget } from "../../state/game-types";

export type ShuffleFrame = {
  id: number;
  imageUrl: string;
};

function artworkUrlForId(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function spriteUrlForId(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function ShuffleAnimation({
  target,
  reducedMotion,
  frames,
  durationMs = 3600
}: {
  target: PokemonTarget;
  reducedMotion: boolean;
  frames: readonly ShuffleFrame[];
  durationMs?: number;
}) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<ReadonlySet<number>>(new Set());
  const finalFrame = { id: target.id, imageUrl: target.artworkUrl ?? target.fallbackSpriteUrl ?? artworkUrlForId(target.id) };
  const displayFrames = frames.length > 0 ? frames : [finalFrame];
  const activeFrame = displayFrames[Math.min(frameIndex, displayFrames.length - 1)] ?? finalFrame;
  const isFinalFrame = activeFrame?.id === target.id;
  const activeImage = failedImages.has(activeFrame?.id ?? 0) ? spriteUrlForId(activeFrame.id) : activeFrame?.imageUrl;

  useEffect(() => {
    let cancelled = false;
    let index = 0;
    let delay = reducedMotion ? 130 : 42;
    let elapsed = 0;
    const maxIndex = Math.max(0, displayFrames.length - 1);
    const reelMaxIndex = Math.max(0, maxIndex - 1);

    const tick = () => {
      if (cancelled) return;
      elapsed += delay;
      const shouldLand = elapsed >= durationMs - 320;
      index = shouldLand ? maxIndex : reelMaxIndex > 0 ? (index + 1) % (reelMaxIndex + 1) : maxIndex;
      setFrameIndex(index);
      if (shouldLand) return;

      const progress = elapsed / durationMs;
      delay = progress < 0.55 ? (reducedMotion ? 150 : 48) : Math.min(reducedMotion ? 300 : 230, delay + 18);
      window.setTimeout(tick, delay);
    };

    setFrameIndex(0);
    const firstTimeout = window.setTimeout(tick, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(firstTimeout);
    };
  }, [displayFrames.length, durationMs, reducedMotion]);

  return (
    <section className={reducedMotion ? "stage-panel shuffle-panel reduced" : "stage-panel shuffle-panel"}>
      <div className="artwork-frame shuffle-artwork" aria-label="Rapidly shuffling mystery Pokemon silhouettes">
        {activeImage ? (
          <img
            key={activeFrame.id}
            className={isFinalFrame ? "pokemon-artwork pokemon-silhouette final-shuffle-frame" : "pokemon-artwork pokemon-silhouette shuffle-frame"}
            src={activeImage}
            alt=""
            aria-hidden="true"
            draggable={false}
            onError={() => setFailedImages((current) => new Set(current).add(activeFrame.id))}
          />
        ) : (
          <div className="placeholder-mon" aria-hidden="true" />
        )}
        {!reducedMotion ? <div className="shuffle-ring" aria-hidden="true" /> : null}
      </div>
      <div className="stage-copy">
        <p className="eyebrow">Choosing your next chase...</p>
        <h2>Shuffling the silhouettes</h2>
        <p className="body-copy">The reel slows down and lands on the final mystery target.</p>
      </div>
    </section>
  );
}

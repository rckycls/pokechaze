import type { CSSProperties } from "react";

type Props = {
  active: boolean;
  reducedMotion: boolean;
};

const corners = ["top-left", "top-right", "bottom-left", "bottom-right"] as const;
const piecesPerCorner = Array.from({ length: 42 }, (_, index) => index);

type ConfettiStyle = CSSProperties & {
  "--tx": string;
  "--ty": string;
  "--spin": string;
};

function confettiStyle(corner: (typeof corners)[number], piece: number): ConfettiStyle {
  const horizontal = 34 + (piece % 9) * 7;
  const vertical = 26 + (piece % 8) * 7;
  const xSign = corner.endsWith("left") ? 1 : -1;
  const ySign = corner.startsWith("top") ? 1 : -1;

  return {
    "--tx": `${xSign * horizontal}vw`,
    "--ty": `${ySign * vertical}vh`,
    "--spin": `${360 + (piece % 8) * 95}deg`,
    animationDelay: `${(piece % 14) * 0.035}s`,
    animationDuration: `${1.45 + (piece % 6) * 0.12}s`
  };
}

export function CelebrationOverlay({ active, reducedMotion }: Props) {
  if (!active) return null;

  return (
    <div className={reducedMotion ? "celebration-overlay reduced" : "celebration-overlay"} aria-hidden="true">
      <div className="celebration-flash" />
      {corners.map((corner) => (
        <div className={`confetti-cannon ${corner}`} key={corner}>
          {piecesPerCorner.map((piece) => (
            <span
              key={`${corner}-${piece}`}
              className={`celebration-piece piece-${piece % 6}`}
              style={confettiStyle(corner, piece)}
            />
          ))}
        </div>
      ))}
      <div className="celebration-burst burst-one" />
      <div className="celebration-burst burst-two" />
    </div>
  );
}

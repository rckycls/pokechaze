import { useEffect } from "react";
import type { GamePhase } from "../state/game-types";

type ShortcutActions = {
  phase: GamePhase;
  start: () => void;
  reveal: () => void;
  skip: () => void;
  addPack: () => void;
  undoPack: () => void;
  complete: () => void;
  next: () => void;
  toggleMute: () => void;
  closePanels: () => void;
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

export function useGameKeyboardShortcuts(actions: ShortcutActions) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = isTypingTarget(event.target);
      if (typing && event.key !== "Escape") return;

      const key = event.key.toLowerCase();
      if (key === " " && actions.phase === "setup") {
        event.preventDefault();
        actions.start();
      }
      if (key === "r" && actions.phase === "guessing") actions.reveal();
      if (key === "s" && actions.phase === "guessing") actions.skip();
      if (key === "p" && actions.phase === "chasing") actions.addPack();
      if (key === "u" && actions.phase === "chasing") actions.undoPack();
      if (key === "c" && actions.phase === "chasing") actions.complete();
      if (key === "n" && actions.phase === "completed") actions.next();
      if (key === "m") actions.toggleMute();
      if (key === "escape") actions.closePanels();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [actions]);
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { useEligiblePool, usePokemonTypes, useTargetChooser } from "./hooks/usePokemonPool";
import { useGameKeyboardShortcuts } from "./hooks/useGameKeyboardShortcuts";
import { useGameStore } from "./state/game-store";
import { AppHeader } from "./components/layout/AppHeader";
import { SetupScreen } from "./components/setup/SetupScreen";
import { LoadingPokemon } from "./components/feedback/LoadingPokemon";
import { ErrorState } from "./components/feedback/ErrorState";
import { ShuffleAnimation, type ShuffleFrame } from "./components/game/ShuffleAnimation";
import { MysteryPokemon } from "./components/game/MysteryPokemon";
import { HiddenName } from "./components/game/HiddenName";
import { GuessForm } from "./components/game/GuessForm";
import { GuessHistory } from "./components/game/GuessHistory";
import { GuessHints } from "./components/game/GuessHints";
import { RevealScreen } from "./components/game/RevealScreen";
import { ChaseControls } from "./components/pack-chase/ChaseControls";
import { CompletionScreen } from "./components/completion/CompletionScreen";
import { HistoryDrawer } from "./components/history/HistoryDrawer";
import { ShortcutDialog } from "./components/layout/ShortcutDialog";
import { CelebrationOverlay } from "./components/feedback/CelebrationOverlay";
import { ConfirmDialog } from "./components/layout/ConfirmDialog";
import { chooseRandomItem, randomIntegerBetween } from "./utils/random";

type ConfirmState = {
  title: string;
  message: string;
  confirmLabel: string;
  tone?: "danger" | "neutral";
  onConfirm: () => void;
} | null;

type LoadingStage = {
  eyebrow: string;
  title: string;
};

const SHUFFLE_DURATION_MS = 3600;

function artworkUrlForId(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function preloadImage(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(resolve, 1500);
    const done = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    image.onload = done;
    image.onerror = done;
    image.src = url;
  });
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function buildShuffleFrames(poolIds: readonly number[], targetId: number, targetImageUrl: string | null): ShuffleFrame[] {
  const reelSize = randomIntegerBetween(10, 15);
  const available = Array.from(new Set(poolIds.filter((id) => id > 0 && id !== targetId)));
  const picked: number[] = [];

  while (picked.length < reelSize - 1 && available.length > 0) {
    const id = chooseRandomItem(available);
    picked.push(id);
    available.splice(available.indexOf(id), 1);
  }

  return [
    ...picked.map((id) => ({ id, imageUrl: artworkUrlForId(id) })),
    { id: targetId, imageUrl: targetImageUrl ?? artworkUrlForId(targetId) }
  ];
}

function loadingProgress(current: number, total: number): LoadingStage {
  return {
    eyebrow: current >= total ? "Almost ready..." : "Preparing the shuffle...",
    title: "Loading next chase"
  };
}

function playCue(muted: boolean, frequency = 520) {
  if (muted || typeof AudioContext === "undefined") return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = "triangle";
  gain.gain.value = 0.04;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.08);
}

export default function App() {
  const {
    game,
    preferences,
    history,
    setSetupOption,
    setPreference,
    startLoading,
    beginShuffle,
    enterGuessing,
    submitGuess,
    revealTarget,
    beginPackChase,
    randomizePackGoal,
    addPack,
    undoPack,
    startTimer,
    resetTimer,
    completeChase,
    endChase,
    resetCurrentGame,
    startAnotherChase,
    deleteHistoryItem,
    clearHistory,
    setError
  } = useGameStore();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [shuffleFrames, setShuffleFrames] = useState<ShuffleFrame[]>([]);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>({
    eyebrow: "Finding your next chase...",
    title: "Loading next chase"
  });
  const typesQuery = usePokemonTypes();
  const poolQuery = useEligiblePool(game.setup);
  const chooseTarget = useTargetChooser(game.setup, game.usedPokemonIds);

  const startChase = useCallback(async () => {
    if (game.phase !== "setup" && game.phase !== "error") return;
    if (poolQuery.isFetching) return;
    try {
      startLoading();
      setLoadingStage({
        eyebrow: "Finding your next chase...",
        title: "Loading next chase"
      });
      const pool = poolQuery.data ?? (await poolQuery.refetch()).data ?? [];
      if (pool.length === 0) {
        setError("No Pokemon match those filters. Adjust generation or type and try again.");
        return;
      }
      const target = await chooseTarget(pool);
      const frames = buildShuffleFrames(
        pool.map((pokemon) => pokemon.id),
        target.id,
        target.artworkUrl ?? target.fallbackSpriteUrl
      );
      let loadedFrames = 0;
      setLoadingStage(loadingProgress(loadedFrames, frames.length));
      const preloadFrames = Promise.all(
        frames.map(async (frame) => {
          await preloadImage(frame.imageUrl);
          loadedFrames += 1;
          setLoadingStage(loadingProgress(loadedFrames, frames.length));
        })
      );
      await Promise.all([preloadFrames, wait(700)]);
      setShuffleFrames(frames);
      beginShuffle(target);
      playCue(preferences.muted, 680);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Check your connection and try again.");
    }
  }, [beginShuffle, chooseTarget, game.phase, poolQuery, preferences.muted, setError, startLoading]);

  useEffect(() => {
    if (game.phase !== "shuffling") return;
    const timeout = window.setTimeout(() => {
      enterGuessing();
      playCue(preferences.muted, 420);
    }, SHUFFLE_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [enterGuessing, game.phase, preferences.muted]);

  const shortcutActions = useMemo(
    () => ({
      phase: game.phase,
      start: startChase,
      reveal: () => revealTarget("manual"),
      skip: () => revealTarget("skipped"),
      addPack: () => {
        addPack();
        playCue(preferences.muted, 360);
      },
      undoPack,
      complete: () => {
        completeChase();
        playCue(preferences.muted, 760);
      },
      next: startAnotherChase,
      toggleMute: () => setPreference("muted", !preferences.muted),
      closePanels: () => {
        setConfirmState(null);
        setHistoryOpen(false);
        setHelpOpen(false);
      }
    }),
    [addPack, completeChase, game.phase, preferences.muted, revealTarget, setPreference, startAnotherChase, startChase, undoPack]
  );
  useGameKeyboardShortcuts(shortcutActions);

  const appClass = game.phase !== "setup" ? "active-round" : "";
  const inlineGuessFeedback = game.feedback && game.feedback !== "Who is that Pokemon?" ? game.feedback : "";

  return (
    <div className={`app ${appClass}`}>
      <AppHeader
        preferences={preferences}
        onPreference={setPreference}
        onHistory={() => setHistoryOpen(true)}
        onHelp={() => setHelpOpen(true)}
        onReset={() =>
          setConfirmState({
            title: "Reset current game?",
            message: "This clears the current chase and returns Pokechaze to setup. Session history stays saved.",
            confirmLabel: "Reset game",
            tone: "danger",
            onConfirm: resetCurrentGame
          })
        }
      />
      <main>
        {game.phase === "setup" ? (
          <SetupScreen
            setup={game.setup}
            preferences={preferences}
            availableTypes={typesQuery.data ?? []}
            loadingTypes={typesQuery.isLoading}
            loadingPool={poolQuery.isFetching}
            poolCount={poolQuery.data?.length ?? 0}
            onSetup={setSetupOption}
            onPreference={setPreference}
            onStart={startChase}
          />
        ) : null}

        {game.phase === "loading-target" ? <LoadingPokemon stage={loadingStage} /> : null}

        {game.phase === "error" ? <ErrorState message={game.error ?? "Check your connection and try again."} onRetry={startChase} /> : null}

        {game.phase === "shuffling" && game.target ? (
          <ShuffleAnimation target={game.target} reducedMotion={false} frames={shuffleFrames} durationMs={SHUFFLE_DURATION_MS} />
        ) : null}

        {game.phase === "guessing" && game.target ? (
          <section className="stage-panel guessing-panel">
            <MysteryPokemon target={game.target} revealed={false} />
            <div className="guess-zone">
              <p className="eyebrow">Who's that Pokemon?</p>
              <HiddenName name={game.target.displayName} revealedIndexes={game.guess.revealedCharacterIndexes} />
              <GuessHints target={game.target} wrongGuessCount={game.guess.wrongGuessCount} />
              <GuessForm
                onSubmit={(guess) => {
                  submitGuess(guess);
                  playCue(preferences.muted, 180);
                }}
              />
              {inlineGuessFeedback ? (
                <p className="inline-feedback" aria-live="polite">
                  {inlineGuessFeedback}
                </p>
              ) : null}
              <GuessHistory guesses={game.guess.guesses} wrongGuessCount={game.guess.wrongGuessCount} />
              <div className="action-bar">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      title: "Reveal this Pokemon?",
                      message: "The answer will be shown immediately and the guess will be marked as manually revealed.",
                      confirmLabel: "Reveal Pokemon",
                      onConfirm: () => revealTarget("manual")
                    })
                  }
                >
                  Reveal Pokemon
                </button>
                <button className="secondary-button" type="button" onClick={() => revealTarget("skipped")}>
                  Skip Guessing
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {game.phase === "revealed" ? <RevealScreen game={game} onBeginChase={beginPackChase} onChooseAnother={startAnotherChase} /> : null}

        {game.phase === "chasing" ? (
          <ChaseControls
            game={game}
            onAdd={() => {
              addPack();
              playCue(preferences.muted, 360);
            }}
            onUndo={undoPack}
            onRandomizePackGoal={() => {
              randomizePackGoal();
              playCue(preferences.muted, 610);
            }}
            onPulled={() => {
              completeChase();
              playCue(preferences.muted, 760);
            }}
            onEnd={() =>
              setConfirmState({
                title: "End this chase?",
                message: "This records the hunt as ended without a successful pull.",
                confirmLabel: "End hunt",
                tone: "danger",
                onConfirm: endChase
              })
            }
            onStartTimer={() => {
              startTimer();
              playCue(preferences.muted, 520);
            }}
            onResetTimer={resetTimer}
          />
        ) : null}

        {game.phase === "completed" ? <CompletionScreen game={game} preferences={preferences} onNext={startAnotherChase} /> : null}
      </main>
      <footer>
        Pokechaze is an unofficial fan-made project and is not affiliated with or endorsed by Nintendo, The Pokemon Company, Game Freak, or Creatures Inc.
      </footer>
      <CelebrationOverlay active={game.phase === "revealed" && game.guess.revealMethod === "guessed"} reducedMotion={false} />
      <HistoryDrawer
        open={historyOpen}
        sessions={history}
        onClose={() => setHistoryOpen(false)}
        onDelete={deleteHistoryItem}
        onRequestClear={() =>
          setConfirmState({
            title: "Clear all history?",
            message: "This permanently removes every saved chase session from this browser.",
            confirmLabel: "Clear history",
            tone: "danger",
            onConfirm: clearHistory
          })
        }
      />
      <ShortcutDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ""}
        message={confirmState?.message ?? ""}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          confirmState?.onConfirm();
          setConfirmState(null);
        }}
      />
    </div>
  );
}

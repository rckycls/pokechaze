import { HelpCircle, History, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { UserPreferences } from "../../state/game-types";

type Props = {
  preferences: UserPreferences;
  onPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  onHistory: () => void;
  onHelp: () => void;
  onReset: () => void;
};

export function AppHeader({ preferences, onPreference, onHistory, onHelp, onReset }: Props) {
  return (
    <header className="app-header">
      <div>
        <h1>Pokechaze</h1>
        <p className="tagline">Guess the Pokemon. Chase the pull.</p>
      </div>
      <nav className="header-actions" aria-label="Application controls">
        <button className="icon-button" type="button" onClick={() => onPreference("muted", !preferences.muted)} aria-label={preferences.muted ? "Unmute sounds" : "Mute sounds"}>
          {preferences.muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <button className="icon-button" type="button" onClick={onHistory} aria-label="Open session history">
          <History size={20} />
        </button>
        <button className="icon-button" type="button" onClick={onHelp} aria-label="Open keyboard shortcuts">
          <HelpCircle size={20} />
        </button>
        <button className="icon-button" type="button" onClick={onReset} aria-label="Reset current game">
          <RotateCcw size={20} />
        </button>
      </nav>
    </header>
  );
}

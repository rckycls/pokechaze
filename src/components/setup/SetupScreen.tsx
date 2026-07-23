import { Play, Settings2 } from "lucide-react";
import { GENERATION_OPTIONS, TYPE_OPTIONS, type ArtworkMode, type Difficulty, type SetupOptions, type UserPreferences } from "../../state/game-types";
import { generationLabel } from "../../utils/pokemon-display-name";

type Props = {
  setup: SetupOptions;
  preferences: UserPreferences;
  availableTypes: string[];
  loadingTypes: boolean;
  loadingPool: boolean;
  poolCount: number;
  onSetup: <K extends keyof SetupOptions>(key: K, value: SetupOptions[K]) => void;
  onPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  onStart: () => void;
};

export function SetupScreen({ setup, preferences, availableTypes, loadingTypes, loadingPool, poolCount, onSetup, onPreference, onStart }: Props) {
  const typeOptions = TYPE_OPTIONS.filter((type) => type === "any" || availableTypes.length === 0 || availableTypes.includes(type));

  return (
    <section className="setup-grid">
      <div className="panel hero-panel">
        <div className="spark-field" aria-hidden="true" />
        <p className="eyebrow">Ready for a reveal?</p>
        <h2>Who is hiding in the next chase?</h2>
        <p className="body-copy">Configure the pool, reveal the silhouette, and track every pack until the pull lands.</p>
        <button className="primary-button big-action" type="button" onClick={onStart} disabled={loadingPool}>
          <Play size={20} />
          {loadingPool ? "Finding Pokemon..." : "Start Chase"}
        </button>
        <p className="pool-note">{loadingPool ? "Checking filters..." : `${poolCount} eligible Pokemon ready`}</p>
      </div>

      <form className="panel control-panel" aria-label="Chase setup">
        <div className="panel-title">
          <Settings2 size={20} />
          <h2>Setup</h2>
        </div>
        <label>
          Generation
          <select value={setup.generation} onChange={(event) => onSetup("generation", event.target.value)}>
            {GENERATION_OPTIONS.map((generation) => (
              <option key={generation} value={generation}>
                {generationLabel(generation)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Type {loadingTypes ? <span className="inline-loader">loading</span> : null}
          <select value={setup.type} onChange={(event) => onSetup("type", event.target.value)} disabled={loadingTypes}>
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {type === "any" ? "Any type" : type[0].toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Difficulty</legend>
          <div className="segmented">
            {(["easy", "normal", "hard"] satisfies Difficulty[]).map((difficulty) => (
              <button key={difficulty} type="button" aria-pressed={setup.difficulty === difficulty} onClick={() => onSetup("difficulty", difficulty)}>
                {difficulty}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Artwork</legend>
          <div className="segmented">
            {(["standard", "shiny", "random"] satisfies ArtworkMode[]).map((mode) => (
              <button key={mode} type="button" aria-pressed={setup.artworkMode === mode} onClick={() => onSetup("artworkMode", mode)}>
                {mode}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="switch-list">
          <label className="switch-row">
            <input type="checkbox" checked={!preferences.muted} onChange={(event) => onPreference("muted", !event.target.checked)} />
            Sound
          </label>
          <label className="switch-row">
            <input type="checkbox" checked={preferences.reducedMotion} onChange={(event) => onPreference("reducedMotion", event.target.checked)} />
            Reduced motion
          </label>
        </div>
      </form>
    </section>
  );
}

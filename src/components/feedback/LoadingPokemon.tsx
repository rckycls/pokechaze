type LoadingStage = {
  eyebrow: string;
  title: string;
};

export function LoadingPokemon({ stage }: { stage: LoadingStage }) {
  return (
    <section className="stage-panel loading-panel" aria-busy="true">
      <div className="loader-orb" aria-hidden="true" />
      <div className="loading-copy">
        <p className="eyebrow">{stage.eyebrow}</p>
        <h2>{stage.title}</h2>
      </div>
      <div className="artwork-frame skeleton" />
    </section>
  );
}

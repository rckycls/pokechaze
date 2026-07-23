type Props = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({ title = "We could not load a Pokemon right now.", message, onRetry }: Props) {
  return (
    <section className="panel error-panel" role="alert">
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry ? (
        <button className="primary-button" type="button" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </section>
  );
}

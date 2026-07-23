export function GuessHistory({ guesses, wrongGuessCount }: { guesses: readonly string[]; wrongGuessCount: number }) {
  return (
    <section className="guess-history" aria-label="Wrong guess history">
      <div>
        <strong>{wrongGuessCount}</strong>
        <span>wrong guesses</span>
      </div>
      <div className="guess-chips">
        {guesses.length === 0 ? <span className="muted">No guesses yet</span> : guesses.map((guess, index) => <span key={`${guess}-${index}`}>{guess}</span>)}
      </div>
    </section>
  );
}

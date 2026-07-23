import { FormEvent, useState } from "react";
import { Send } from "lucide-react";

type Props = {
  onSubmit: (guess: string) => void;
};

export function GuessForm({ onSubmit }: Props) {
  const [value, setValue] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const guess = value.trim();
    if (!guess) return;
    onSubmit(guess);
    setValue("");
  }

  return (
    <form className="guess-form" onSubmit={submit}>
      <label htmlFor="guess-input">Enter your guess</label>
      <div className="guess-row">
        <input id="guess-input" value={value} onChange={(event) => setValue(event.target.value)} autoComplete="off" placeholder="Pokemon name" />
        <button className="primary-button" type="submit">
          <Send size={18} />
          Submit Guess
        </button>
      </div>
    </form>
  );
}

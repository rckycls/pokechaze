import { getHiddenName } from "../../utils/letter-reveal";

export function HiddenName({ name, revealedIndexes }: { name: string; revealedIndexes: readonly number[] }) {
  return <p className="hidden-name" aria-label="Hidden Pokemon name">{getHiddenName(name, revealedIndexes)}</p>;
}

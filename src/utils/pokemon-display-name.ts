export const DISPLAY_NAME_ALIASES: Record<string, string> = {
  "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.",
  "ho-oh": "Ho-Oh",
  "porygon-z": "Porygon-Z",
  farfetchd: "Farfetch'd",
  sirfetchd: "Sirfetch'd",
  "type-null": "Type: Null",
  "nidoran-f": "Nidoran♀",
  "nidoran-m": "Nidoran♂",
  flabebe: "Flabébé",
  "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o",
  "kommo-o": "Kommo-o",
  "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao",
  "ting-lu": "Ting-Lu",
  "chi-yu": "Chi-Yu"
};

export function toDisplayName(apiName: string): string {
  const alias = DISPLAY_NAME_ALIASES[apiName];
  if (alias) return alias;

  return apiName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function generationLabel(value: string): string {
  if (value === "all") return "All generations";
  return value.replace("generation-", "Generation ").toUpperCase();
}

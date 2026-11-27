import { suggestionsBySection, type Section } from "../../data/portfolio";
import { SuggestionBubblesView } from "./suggestion-bubbles.view";

type SuggestionBubblesProps = {
  section: Section;
  onPick: (command: string) => void;
};

export function SuggestionBubbles({ section, onPick }: SuggestionBubblesProps) {
  return <SuggestionBubblesView suggestions={suggestionsBySection[section]} onPick={onPick} />;
}

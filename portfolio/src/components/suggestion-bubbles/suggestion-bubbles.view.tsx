import { tv } from "tailwind-variants";
import type { Suggestion } from "../../data/portfolio";

const bubbles = tv({
  slots: {
    root: [
      "flex w-full flex-wrap items-center justify-center gap-[0.2rem]",
      "px-1 pb-0.5 pt-1",
      "@[420px]/screen:gap-2 @[420px]/screen:px-2.5 @[420px]/screen:pb-1 @[420px]/screen:pt-2",
    ],
    label: [
      "w-full text-center text-neon-dim",
      "text-[clamp(0.45rem,2.2cqi,0.7rem)]",
      "@[420px]/screen:text-terminal-xs",
    ],
    chip: [
      "relative z-10 inline-flex cursor-pointer items-center rounded-full",
      "min-h-0 border border-border bg-neon-soft",
      "px-[0.35rem] py-[0.1rem]",
      "text-[clamp(0.48rem,2.4cqi,0.8rem)] leading-tight text-neon-secondary no-underline",
      "transition-colors hover:bg-neon-soft-hover hover:text-text-bright",
      "@[420px]/screen:px-3 @[420px]/screen:py-1.5 @[420px]/screen:text-terminal",
    ],
  },
});

const { root, label, chip } = bubbles();

type SuggestionBubblesViewProps = {
  suggestions: readonly Suggestion[];
  onPick: (command: string) => void;
};

export function SuggestionBubblesView({ suggestions, onPick }: SuggestionBubblesViewProps) {
  return (
    <div className={root()} role="group" aria-label="Quick replies">
      <p className={label()}>suggested</p>
      {suggestions.map((suggestion) => (
        <button
          key={suggestion.command}
          type="button"
          className={chip()}
          onClick={() => onPick(suggestion.command)}
        >
          {suggestion.label}
        </button>
      ))}
    </div>
  );
}

import { TerminalInput } from "../terminal-input";
import { TerminalOutput } from "../terminal-output";
import type { TerminalLine } from "../../utils/commands";
import { tv } from "tailwind-variants";

const terminal = tv({
  slots: {
    root: ["flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-transparent"],
    titlebar: [
      "flex min-w-0 items-center justify-between gap-1",
      "border-b border-border px-1.5 py-1",
      "@[420px]/screen:gap-3 @[420px]/screen:px-3.5 @[420px]/screen:py-3",
    ],
    controls: "flex shrink-0 gap-1",
    controlRed:
      "h-1.5 w-1.5 rounded-full bg-control-red @[420px]/screen:h-2.5 @[420px]/screen:w-2.5",
    controlYellow:
      "h-1.5 w-1.5 rounded-full bg-control-yellow @[420px]/screen:h-2.5 @[420px]/screen:w-2.5",
    controlGreen:
      "h-1.5 w-1.5 rounded-full bg-control-green @[420px]/screen:h-2.5 @[420px]/screen:w-2.5",
    title: [
      "min-w-0 truncate text-right text-text-muted",
      "text-[clamp(0.45rem,2.1cqi,0.82rem)]",
      "@[420px]/screen:text-terminal-link",
    ],
    body: [
      "flex min-h-0 flex-1 flex-col overflow-hidden",
      "px-1.5 pt-1.5 pb-1",
      "@[420px]/screen:px-3.5 @[420px]/screen:pt-4 @[420px]/screen:pb-3",
    ],
  },
});

const {
  root,
  titlebar,
  controls,
  controlRed,
  controlYellow,
  controlGreen,
  title: titleSlot,
  body,
} = terminal();

type TerminalViewProps = {
  title: string;
  lines: TerminalLine[];
  prompt: string;
  onSubmit: (value: string) => void;
  onHistory: (direction: "up" | "down") => string | null;
  onBodyClick: () => void;
};

export function TerminalView({
  title,
  lines,
  prompt,
  onSubmit,
  onHistory,
  onBodyClick,
}: TerminalViewProps) {
  return (
    <section className={root()} aria-label="Interactive terminal">
      <div className={titlebar()}>
        <div className={controls()} aria-hidden="true">
          <span className={controlRed()} />
          <span className={controlYellow()} />
          <span className={controlGreen()} />
        </div>
        <span className={titleSlot()} title={title}>
          {title}
        </span>
      </div>

      <div className={body()} onClick={onBodyClick}>
        <TerminalOutput lines={lines} />
        <TerminalInput prompt={prompt} onSubmit={onSubmit} onHistory={onHistory} />
      </div>
    </section>
  );
}

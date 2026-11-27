import type { Section } from "../../data/portfolio";
import { emitCommandDust } from "../../lib/command-fx";
import { SuggestionBubbles } from "../suggestion-bubbles";
import { TerminalView } from "./terminal.view";
import { useTerminalFocusHotkey } from "./use-terminal-focus-hotkey";
import { useTerminal } from "./use-terminal";

type TerminalProps = {
  section: Section;
  onNavigate: (section: Section) => void;
};

export function Terminal({ section, onNavigate }: TerminalProps) {
  useTerminalFocusHotkey();

  const { title, lines, prompt, submit, navigateHistory, focusInput } = useTerminal({
    section,
    onNavigate,
  });

  const run = (value: string) => {
    submit(value);
    emitCommandDust();
  };

  return (
    <div className="@container/screen flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden">
      <TerminalView
        title={title}
        lines={lines}
        prompt={prompt}
        onSubmit={run}
        onHistory={navigateHistory}
        onBodyClick={focusInput}
      />
      <SuggestionBubbles section={section} onPick={run} />
    </div>
  );
}

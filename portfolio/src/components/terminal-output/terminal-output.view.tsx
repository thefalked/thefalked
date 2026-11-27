import type { RefObject } from "react";
import { tv } from "tailwind-variants";
import type { TerminalLine } from "../../utils/commands";
import { getLineDataAttributes, isAsciiBlock, parseKeyInfoLine } from "./terminal-output.logic";

const terminalOutput = tv({
  slots: {
    output: [
      "terminal-scrollbar min-h-0 min-w-0 flex-1",
      "overflow-y-auto overflow-x-hidden",
      "pr-0.5 pb-1.5 @[420px]/screen:pr-2 @[420px]/screen:pb-4",
    ],
    anchor: "",
    line: [
      "min-w-0 break-words leading-snug text-text",
      "text-[clamp(0.52rem,3.1cqi,0.9rem)]",
      "data-[type=command]:text-[clamp(0.55rem,3.3cqi,0.9rem)]",
      "data-[type=error]:text-error",
      "data-[variant=help-heading]:text-[clamp(0.48rem,2.6cqi,0.8rem)] data-[variant=help-heading]:text-neon-dim",
      "data-[variant=help-row]:text-[clamp(0.52rem,3.1cqi,0.85rem)] data-[variant=help-row]:text-neon data-[variant=help-row]:neon-glow-soft",
      "data-[variant=help-hint]:text-[clamp(0.45rem,2.4cqi,0.75rem)] data-[variant=help-hint]:text-neon-dim",
      "data-[variant=hint]:text-[clamp(0.45rem,2.4cqi,0.75rem)] data-[variant=hint]:text-neon-dim",
    ],
    commandPrompt: "font-medium text-[clamp(0.55rem,3.3cqi,0.9rem)] text-neon neon-glow-soft",
    commandText: "text-text-bright",
    keyInfoRow: [
      "grid grid-cols-[4.5ch_1fr] items-baseline gap-x-1.5 tabular-nums",
      "text-[clamp(0.52rem,3.1cqi,0.85rem)]",
      "@[420px]/screen:grid-cols-[5.5ch_1fr] @[420px]/screen:gap-x-4",
    ],
    keyInfoLabel: "font-medium text-[clamp(0.5rem,2.9cqi,0.8rem)] text-neon neon-glow-soft",
    keyInfoValue: "text-text-bright",
    link: [
      "relative z-10 inline-block cursor-pointer text-neon-muted no-underline",
      "text-[clamp(0.52rem,3.1cqi,0.82rem)]",
      "hover:text-neon hover:neon-glow-hover",
    ],
    linkDescription: "text-[clamp(0.45rem,2.4cqi,0.75rem)] text-neon-dim",
    asciiScroll: "max-w-full overflow-x-auto overflow-y-hidden",
    ascii: [
      "m-0 font-mono whitespace-pre text-neon",
      "text-[clamp(0.24rem,2.05cqi,0.68rem)] leading-[1.05]",
    ],
  },
});

const {
  line: lineSlot,
  link,
  linkDescription,
  asciiScroll,
  ascii,
  commandPrompt,
  commandText,
  keyInfoRow,
  keyInfoLabel,
  keyInfoValue,
  output,
  anchor,
} = terminalOutput();

type TerminalLineViewProps = {
  line: TerminalLine;
};

type LinkLine = Extract<TerminalLine, { type: "link" }>;
type TextLine = Extract<TerminalLine, { type: "command" | "output" | "error" }>;

function TerminalLineLink({ line }: { line: LinkLine }) {
  return (
    <div className={lineSlot()} data-type="link">
      <a href={line.href} target="_blank" rel="noreferrer" className={link()}>
        &gt; {line.label}
      </a>
      {line.description ? <span className={linkDescription()}> — {line.description}</span> : null}
    </div>
  );
}

function TerminalLineEmpty() {
  return (
    <div className={lineSlot()} data-type="empty">
      &nbsp;
    </div>
  );
}

function TerminalLineAscii({ text }: { text: string }) {
  return (
    <div className={lineSlot()} data-type="output">
      <div className={asciiScroll()}>
        <pre className={ascii()}>{text}</pre>
      </div>
    </div>
  );
}

function TerminalLineKeyInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className={lineSlot()} data-type="output">
      <div className={keyInfoRow()}>
        <span className={keyInfoLabel()}>{label}</span>
        <span className={keyInfoValue()}>{value}</span>
      </div>
    </div>
  );
}

function TerminalLineDefault({ line }: { line: TextLine }) {
  const dataAttributes = getLineDataAttributes(line);

  return (
    <div className={lineSlot()} {...dataAttributes}>
      {line.type === "command" ? (
        <>
          <span className={commandPrompt()}>$</span>{" "}
          <span className={commandText()}>{line.text}</span>
        </>
      ) : (
        line.text
      )}
    </div>
  );
}

function TerminalLineView({ line }: TerminalLineViewProps) {
  if (line.type === "link") {
    return <TerminalLineLink line={line} />;
  }

  if (!line.text) {
    return <TerminalLineEmpty />;
  }

  if (line.type === "output" && isAsciiBlock(line.text)) {
    return <TerminalLineAscii text={line.text} />;
  }

  const keyInfo = line.type === "output" ? parseKeyInfoLine(line.text) : null;
  if (keyInfo) {
    return <TerminalLineKeyInfo label={keyInfo.label} value={keyInfo.value} />;
  }

  return <TerminalLineDefault line={line} />;
}

type TerminalOutputViewProps = {
  lines: TerminalLine[];
  endRef: RefObject<HTMLDivElement | null>;
};

export function TerminalOutputView({ lines, endRef }: TerminalOutputViewProps) {
  return (
    <div className={output()}>
      {lines.map((line, index) => (
        <TerminalLineView key={`${index}-${line.type}`} line={line} />
      ))}
      <div ref={endRef} className={anchor()} data-terminal-end />
    </div>
  );
}

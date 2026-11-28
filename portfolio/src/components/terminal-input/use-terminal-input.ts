import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
type UseTerminalInputOptions = {
  prompt: string;
  onSubmit: (value: string) => void;
  onHistory: (direction: "up" | "down") => string | null;
};

function shouldAutofocusTerminal() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  // Coarse pointers (phones) open the OS keyboard on focus, which shrinks the
  // phone shell. Only autofocus when a fine pointer is available.
  try {
    return window.matchMedia("(pointer: fine)").matches;
  } catch {
    return true;
  }
}

export function useTerminalInput({ prompt, onSubmit, onHistory }: UseTerminalInputOptions) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!shouldAutofocusTerminal()) return;
    inputRef.current?.focus();
  }, [prompt]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(value);
    setValue("");
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const previous = onHistory("up");
      if (previous !== null) setValue(previous);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = onHistory("down");
      if (next !== null) setValue(next);
    }
  };

  return {
    value,
    inputRef,
    handleSubmit,
    handleChange,
    handleKeyDown,
  };
}

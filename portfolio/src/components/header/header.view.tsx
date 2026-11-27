import { Link } from "@tanstack/react-router";
import { tv } from "tailwind-variants";
import type { Section } from "../../data/portfolio";

const header = tv({
  slots: {
    root: [
      "pointer-events-none relative z-1 flex flex-col gap-2 px-2 py-2.5",
      "max-md:gap-1.5",
      "lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-6 lg:py-5",
    ],
    prompt: [
      "pointer-events-auto min-w-0 max-w-full rounded-md bg-surface-elevated/80 px-2.5 py-1.5",
      "text-terminal-xs no-underline backdrop-blur-sm",
      "hover:bg-neon-soft-hover hover:text-neon-secondary",
      "lg:text-terminal-md lg:whitespace-nowrap lg:px-3 lg:py-1.5",
    ],
    username: "text-neon",
    host: "text-neon-secondary max-md:hidden",
    symbolDim: "text-neon-dim max-md:hidden",
    path: "text-neon-muted",
    nav: [
      "pointer-events-none flex w-full min-w-0 gap-1.5 overflow-x-auto",
      "scrollbar-none lg:w-auto lg:justify-end lg:gap-1.5 lg:overflow-visible",
    ],
    navLink: [
      "pointer-events-auto group relative inline-flex shrink-0 items-center gap-1.5",
      "min-h-9 rounded-md bg-surface-elevated/80 px-2.5 py-1.5 text-terminal-xs no-underline",
      "backdrop-blur-sm transition-colors",
      "hover:bg-neon-soft-hover data-[active=true]:bg-neon-soft",
      "lg:min-h-0 lg:gap-2 lg:px-3 lg:py-1.5 lg:text-terminal-md",
    ],
    navDot: [
      "hidden h-1.5 w-1.5 shrink-0 rounded-full bg-neon",
      "shadow-neon-dot",
      "group-data-[active=true]:inline-block",
    ],
    navPrefix: "text-neon-secondary",
    navSection: "text-neon-muted group-hover:!text-neon group-data-[active=true]:!text-neon",
  },
});

const {
  root,
  prompt,
  username: usernameSlot,
  host: hostSlot,
  symbolDim,
  path,
  nav,
  navLink,
  navDot,
  navPrefix,
  navSection,
} = header();

type HeaderViewProps = {
  username: string;
  host: string;
  navItems: ReadonlyArray<{ label: string; path: string; section: Section }>;
};

export function HeaderView({ username, host, navItems }: HeaderViewProps) {
  return (
    <header className={root()}>
      <Link to="/" className={prompt()}>
        <span className={usernameSlot()}>{username}</span>
        <span className={symbolDim()}>@</span>
        <span className={hostSlot()}>{host}</span>
        <span className={symbolDim()}>:</span>
        <span className={path()}>~</span>
        <span className={path()}>$</span>
      </Link>

      <nav className={nav()} aria-label="Main navigation">
        {navItems.map(({ label, path, section }) => (
          <Link
            key={path}
            to={path}
            className={navLink()}
            activeProps={{ "data-active": true }}
            activeOptions={path === "/" ? { exact: true } : undefined}
            aria-label={label}
          >
            <span className={navDot()} aria-hidden="true" />
            <span className={navPrefix()}>cd </span>
            <span className={navSection()}>{section}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}

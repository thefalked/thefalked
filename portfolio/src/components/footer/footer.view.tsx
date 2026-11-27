import { tv } from "tailwind-variants";

const footer = tv({
  slots: {
    root: [
      "pointer-events-none relative z-1 flex flex-col gap-1.5 px-2 pt-2",
      "pb-[max(0.75rem,env(safe-area-inset-bottom))] text-terminal-xs",
      "lg:flex-row lg:items-center lg:justify-between lg:gap-3",
      "lg:px-6 lg:pt-4 lg:pb-5 lg:text-terminal-link",
    ],
    statusGroup: [
      "pointer-events-auto inline-flex min-w-0 max-w-full flex-wrap items-center gap-2",
      "rounded-md bg-surface-elevated/80 px-2.5 py-1.5 backdrop-blur-sm",
      "lg:gap-2.5 lg:px-3 lg:py-2",
    ],
    statusDot: ["h-[7px] w-[7px] shrink-0 rounded-full bg-neon", "shadow-neon-dot"],
    status: "text-neon",
    copyright: "text-neon-dim max-md:hidden",
    links: "pointer-events-none flex flex-wrap gap-1.5 lg:gap-2.5",
    link: [
      "pointer-events-auto inline-flex min-h-9 items-center rounded-md",
      "bg-surface-elevated/80 px-2.5 py-1.5 text-neon-dim no-underline backdrop-blur-sm",
      "hover:bg-neon-soft-hover hover:text-neon-muted lg:min-h-0 lg:px-3 lg:py-1.5",
    ],
  },
});

const { root, statusGroup, statusDot, status, copyright, links, link } = footer();

type FooterViewProps = {
  name: string;
  year: number;
  status: string;
  socials: ReadonlyArray<{ label: string; href: string }>;
};

export function FooterView({ name, year, status: statusText, socials }: FooterViewProps) {
  return (
    <footer className={root()}>
      <div className={statusGroup()}>
        <span className={statusDot()} aria-hidden="true" />
        <span className={status()}>{statusText}</span>
        <span className={copyright()}>
          {name} &copy; {year}
        </span>
      </div>

      <div className={links()}>
        {socials.map((social) => (
          <a
            key={social.label}
            href={social.href}
            target="_blank"
            rel="noreferrer"
            className={link()}
          >
            {social.label}
          </a>
        ))}
      </div>
    </footer>
  );
}

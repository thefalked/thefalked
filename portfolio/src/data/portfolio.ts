export const portfolio = {
  username: "thefalked",
  host: "portfolio",
  name: "Giuliano Crivelli",
  role: "Frontend Developer",
  location: "Brazil",
  stack: "TypeScript · React · Vite+ · TanStack Router · Tailwind Variants",
  email: "giuliano@thefalked.dev",
  company: "@shiftinc",
  bio: "Frontend developer focused on clean UI and developer experience.",
  socials: [
    { label: "github", href: "https://github.com/thefalked" },
    { label: "linkedin", href: "https://linkedin.com/in/giuliano-crivelli" },
    { label: "email", href: "mailto:giuliano@thefalked.dev" },
  ],
  projects: [
    {
      name: "lohanmoraes",
      href: "https://lohanmoraes.com/",
      description: "Singer and instrument teacher portfolio.",
    },
    {
      name: "04-design-system",
      href: "https://thefalked.github.io/04-design-system/?path=/story/home--page",
      description: "Monorepo for a component library and design system.",
    },
    {
      name: "02-ignite-timer",
      href: "https://ignite-timer-thefalked.vercel.app/",
      description: "Pomodoro timer built with React, TypeScript, and Vite.",
    },
    {
      name: "Drink-Count",
      href: "https://drink-count.vercel.app/pt-BR",
      description: "Simple app to track drink liters and costs.",
    },
  ],
} as const;

/** Compact stacked banner so it fits the phone glass without horizontal scroll. */
export const asciiBanner = `  ____ _       _ _
 / ___(_)_   _| (_) __ _ _ __   ___
| |  _| | | | | | |/ _\` | '_ \\ / _ \\
| |_| | | |_| | | | (_| | | | | (_) |
 \\____|_|\\__,_|_|_|\\__,_|_| |_|\\___/
  ____      _            _ _ _
 / ___|_ __(_)_   _____ | | (_)
| |   | '__| \\ \\ / / _ \\| | | |
| |___| |  | |\\ V /  __/| | | |
 \\____|_|  |_| \\_/ \\___||_|_|_|`;

export type Section = "home" | "projects" | "socials";

export const channelOrder: Section[] = ["home", "projects", "socials"];

export const navItems: { label: string; section: Section; path: string }[] = [
  { label: "cd home", section: "home", path: "/" },
  { label: "cd projects", section: "projects", path: "/projects" },
  { label: "cd socials", section: "socials", path: "/socials" },
];

export type Suggestion = { label: string; command: string };

export const suggestionsBySection: Record<Section, Suggestion[]> = {
  home: [
    { label: "whoami", command: "whoami" },
    { label: "projects", command: "cd projects" },
    { label: "socials", command: "cd socials" },
    { label: "help", command: "help" },
  ],
  projects: [
    { label: "list all", command: "ls projects" },
    { label: "home", command: "cd home" },
    { label: "socials", command: "cd socials" },
    { label: "clear", command: "clear" },
  ],
  socials: [
    { label: "list links", command: "ls socials" },
    { label: "home", command: "cd home" },
    { label: "projects", command: "cd projects" },
    { label: "whoami", command: "whoami" },
  ],
};

export const helpCommands = [
  { cmd: "ls projects", desc: "list projects" },
  { cmd: "ls socials", desc: "list social links" },
  { cmd: "cd projects", desc: "go to projects" },
  { cmd: "cd socials", desc: "go to socials" },
  { cmd: "cd home", desc: "go to home" },
  { cmd: "whoami", desc: "who am I?" },
  { cmd: "pwd", desc: "print working directory" },
  { cmd: "clear", desc: "clear terminal" },
  { cmd: "help", desc: "show this message" },
];

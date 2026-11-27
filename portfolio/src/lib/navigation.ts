import { channelOrder, type Section } from "../data/portfolio";

export function pathToSection(pathname: string): Section {
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/socials")) return "socials";
  return "home";
}

export function sectionToPath(section: Section) {
  if (section === "projects") return "/projects";
  if (section === "socials") return "/socials";
  return "/";
}

export function getWindowPath(section: Section) {
  return section === "home" ? "~" : section;
}

export function getAdjacentSection(section: Section, direction: "prev" | "next"): Section {
  const index = channelOrder.indexOf(section);
  const offset = direction === "next" ? 1 : -1;
  const nextIndex = (index + offset + channelOrder.length) % channelOrder.length;
  return channelOrder[nextIndex] ?? section;
}

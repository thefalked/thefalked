import { portfolio, type Section } from "../data/portfolio";

export function getDocumentTitle(section: Section) {
  if (section === "home") return portfolio.name;
  if (section === "projects") return `Projects — ${portfolio.name}`;
  return `Socials — ${portfolio.name}`;
}

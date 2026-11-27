import { describe, expect, it } from "vite-plus/test";
import { getAdjacentSection, getWindowPath, pathToSection, sectionToPath } from "./navigation";

describe("pathToSection", () => {
  it("maps root path to home", () => {
    expect(pathToSection("/")).toBe("home");
  });

  it("maps projects path to projects", () => {
    expect(pathToSection("/projects")).toBe("projects");
  });

  it("maps socials path to socials", () => {
    expect(pathToSection("/socials")).toBe("socials");
  });
});

describe("sectionToPath", () => {
  it("maps sections to route paths", () => {
    expect(sectionToPath("home")).toBe("/");
    expect(sectionToPath("projects")).toBe("/projects");
    expect(sectionToPath("socials")).toBe("/socials");
  });
});

describe("getWindowPath", () => {
  it("maps sections to terminal window labels", () => {
    expect(getWindowPath("home")).toBe("~");
    expect(getWindowPath("projects")).toBe("projects");
    expect(getWindowPath("socials")).toBe("socials");
  });
});

describe("getAdjacentSection", () => {
  it("cycles channels forward and backward", () => {
    expect(getAdjacentSection("home", "next")).toBe("projects");
    expect(getAdjacentSection("projects", "next")).toBe("socials");
    expect(getAdjacentSection("socials", "next")).toBe("home");
    expect(getAdjacentSection("home", "prev")).toBe("socials");
  });
});

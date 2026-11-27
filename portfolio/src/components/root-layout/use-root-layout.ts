import { useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import type { Section } from "../../data/portfolio";
import { getDocumentTitle } from "../../lib/document-title";
import { pathToSection, sectionToPath } from "../../lib/navigation";
import { prefersReducedMotion } from "../../lib/quality";

export function useRootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const section = pathToSection(pathname);
  const [poweredOn, setPoweredOn] = useState(true);
  const [channelFlash, setChannelFlash] = useState(false);
  const previousSection = useRef(section);
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    document.title = getDocumentTitle(section);
  }, [section]);

  useEffect(() => {
    if (previousSection.current === section) return;
    previousSection.current = section;

    if (prefersReducedMotion() || !poweredOn) return;

    setChannelFlash(true);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setChannelFlash(false), 560);

    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, [section, poweredOn]);

  const onNavigate = (nextSection: Section) => {
    void navigate({ to: sectionToPath(nextSection) });
  };

  const onTogglePower = () => {
    setPoweredOn((current) => {
      const next = !current;
      if (!next) setChannelFlash(false);
      return next;
    });
  };

  return { section, onNavigate, poweredOn, onTogglePower, channelFlash };
}

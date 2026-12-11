"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { palette, startGradient } from "@/lib/liveGradient";

const DARK = palette(["#000000", "#12066b", "#3a22ff", "#8b7dff", "#f1edff"]);
/* Light mode has a ramp of its own for the hero, as strong as the dark one. The
   rest of the page stays pale enough for dark text to run over it. */
const LIGHT = palette(["#f6f6f9", "#d3cbff", "#9c8bff", "#7a64ff", "#5a3cff"]);
const LIGHT_HERO = palette(["#f6f6f9", "#c6bcff", "#6f55ff", "#3a1cff", "#9a86ff"]);

/* The light the contact's switch turns on. It fills the screen, so it stops
   short of white for the text on top to stay readable. */
const DARK_LIT = palette(["#000000", "#1c0c9c", "#3a22ff", "#4b34ff", "#6450ff"]);
const LIGHT_LIT = palette(["#f6f6f9", "#ddd7ff", "#c8c0ff", "#b3a8ff", "#a294ff"]);

/* The page's live background. Tallest on the home hero, low in between, where
   there is text to read. At the contact it waits for the switch (html[data-lit],
   set by FinalCTA), then takes the whole screen. */
export default function LiveGradient() {
  const ref = useRef<HTMLCanvasElement>(null);
  const path = usePathname();
  const off = path === "/events"; // has its own full-screen stage
  const home = path === "/";

  useEffect(() => {
    if (!ref.current) return;
    const root = document.documentElement;
    /* How far down the last screen the page is, 0..1. */
    const end = () => 1 - Math.min(1, (root.scrollHeight - window.innerHeight - window.scrollY) / (window.innerHeight * 0.7));
    const lit = () => ("lit" in root.dataset ? end() : 0);
    /* How far up the home page, 0..1. */
    const top = () => (home ? 1 - Math.min(1, window.scrollY / (window.innerHeight * 0.8)) : 0);
    const ramp = new Float32Array(15);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mix = 0;
    return startGradient(ref.current, {
      kind: "wave",
      colors: () => {
        const light = root.dataset.theme === "light";
        mix += (lit() - mix) * (still ? 1 : 0.09);
        const [a, b] = light ? [LIGHT, LIGHT_LIT] : [DARK, DARK_LIT];
        const hero = light ? top() : 0;
        for (let k = 0; k < 15; k++) {
          const base = a[k] + (LIGHT_HERO[k] - a[k]) * hero;
          ramp[k] = base + (b[k] - base) * mix;
        }
        return ramp;
      },
      level: () => {
        if (!home) return 0.5;
        // Lower on white, where it would swallow the name's violet.
        const tall = root.dataset.theme === "light" ? 0.4 : 0.5;
        return 0.5 + tall * top() + 2.1 * lit();
      },
    });
  }, [home, off]);

  if (off) return null;
  return (
    <div aria-hidden className="live-gradient">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

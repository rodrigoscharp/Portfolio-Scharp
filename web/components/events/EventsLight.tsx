"use client";

import { useEffect, useRef } from "react";
import { palette, startGradient } from "@/lib/liveGradient";

/* The home's living light behind the events, always in its indigo family: each
   event leans it towards a different neighbour, so it still turns on the way
   from one to the next. */
const RAMPS = [
  ["#000000", "#12066b", "#3a22ff", "#8b7dff", "#f1edff"],
  ["#000000", "#2a0670", "#6a1fff", "#b085ff", "#f5edff"],
  ["#000000", "#05165f", "#1f4dff", "#7da2ff", "#edf3ff"],
].map(palette);

/** level: how high the light stands, 0..1. */
export default function EventsLight({ index, level }: { index: number; level: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const now = useRef({ index, level });

  useEffect(() => {
    now.current = { index, level };
  }, [index, level]);

  useEffect(() => {
    if (!ref.current) return;
    const ramp = () => RAMPS[now.current.index % RAMPS.length];
    const cur = Float32Array.from(ramp());
    return startGradient(ref.current, {
      kind: "wave",
      level: () => now.current.level,
      colors: () => {
        const to = ramp();
        for (let k = 0; k < cur.length; k++) cur[k] += (to[k] - cur[k]) * 0.07;
        return cur;
      },
    });
  }, []);

  // The CSS gradient only shows without WebGL.
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#3a22ff,#12066b_22%,#000_48%)]">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { palette, startGradient } from "@/lib/liveGradient";
import { PROJECT_LIGHT } from "@/lib/timeline";

/* Gives each project its own folds. */
const SEEDS: Record<string, number> = { muno: 2.2, myhub: 4.4, campo: 0.6 };

/* A project's living light, filling its parent. */
export default function Silk({ slug }: { slug: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hex = PROJECT_LIGHT[slug] ?? PROJECT_LIGHT.myhub;
  const seed = SEEDS[slug] ?? 3.1;
  useEffect(() => {
    if (!ref.current) return;
    const colors = palette(hex);
    return startGradient(ref.current, { kind: "silk", colors: () => colors, seed });
  }, [hex, seed]);
  // The CSS gradient only shows without WebGL.
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ background: `linear-gradient(to top, ${hex[3]}, ${hex[2]} 25%, ${hex[1]} 55%, ${hex[0]} 90%)` }}
    >
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

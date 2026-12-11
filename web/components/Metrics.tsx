"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { METRICS } from "@/lib/data";
import { METRICS_PT } from "@/lib/data.pt";
import { useL, useLang } from "@/lib/i18n";
import { palette, startGradient } from "@/lib/liveGradient";

type Metric = (typeof METRICS)[number];

/* The first two figures get a tile each, with light of their own. */
const LIGHTS = [
  ["#000000", "#12066b", "#3a22ff", "#6f5cff", "#a89dff"],
  ["#000000", "#05165f", "#1f4dff", "#4f80ff", "#9dbbff"],
];

/* Counts from 0 to the value the first time it is seen. onProgress gets 0 to 1
   alongside, for whatever moves with the count. */
function Count({ m, onProgress }: { m: Metric; onProgress?: (p: number) => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const fmt = (v: number) => `${m.prefix ?? ""}${Math.round(v).toLocaleString("en-US")}${m.suffix ?? ""}`;

  // Writes the text straight to the node: no React render per animation frame.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = (p: number) => {
      el.textContent = fmt(m.value * p);
      onProgress?.(p);
    };
    if (reduce) return show(1);
    if (!seen) return show(0);
    const c = animate(0, 1, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: show });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduce, m.value]);

  return (
    <>
      <span className="sr-only">{fmt(m.value)}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {fmt(m.value)}
      </span>
    </>
  );
}

/* A figure with a light that climbs while it counts. */
function Tile({ m, light, seed }: { m: Metric; light: string[]; seed: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    if (!cv.current) return;
    const colors = palette(light);
    return startGradient(cv.current, {
      kind: "wave",
      seed,
      colors: () => colors,
      level: () => 0.1 + 0.8 * progress.current,
    });
  }, [light, seed]);

  return (
    <li className="relative min-h-[clamp(220px,19vw,290px)] overflow-hidden rounded-[clamp(16px,1.95vw,28px)] border border-line bg-black text-white [container-type:inline-size]">
      {/* The CSS gradient only shows without WebGL. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: `linear-gradient(to top, ${light[2]}, ${light[1]} 30%, ${light[0]} 60%)` }}
      >
        <canvas ref={cv} className="h-full w-full" />
      </div>
      <div className="relative p-[clamp(16px,6cqi,28px)]">
        <p className="display text-[19cqi] leading-none">
          <Count m={m} onProgress={(p) => void (progress.current = p)} />
        </p>
        <p className="mt-[clamp(8px,2.6cqi,12px)] max-w-[18em] text-[clamp(14px,4.2cqi,17px)] leading-[1.35]">
          <b className="font-semibold">{m.tag}</b>
          <br />
          {m.label}
        </p>
      </div>
    </li>
  );
}

export default function Metrics() {
  const { t } = useLang();
  const metrics = useL(METRICS, METRICS_PT);
  return (
    <section id="impact" aria-label={t("Impact in numbers", "Impacto em números")} className="mx-auto max-w-[1434px] px-[clamp(12px,1.5vw,22px)] pb-24 md:pb-36">
      <div className="grid gap-[clamp(10px,1.2vw,18px)] lg:grid-cols-[2fr_1fr]">
        <ul className="grid grid-cols-2 gap-[inherit]">
          {metrics.slice(0, 2).map((m, i) => (
            <Tile key={m.value} m={m} light={LIGHTS[i]} seed={i * 9} />
          ))}
        </ul>
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-[clamp(16px,1.95vw,28px)] border border-line bg-bg/60">
          {metrics.slice(2).map((m) => (
            <li key={m.value} className="flex flex-1 items-center gap-4 px-[clamp(16px,1.7vw,26px)] py-3.5">
              <p className="display w-[2.6em] shrink-0 text-[clamp(1.7rem,2.3vw,2.2rem)] leading-none">
                <Count m={m} />
              </p>
              <p className="text-[15px] leading-snug">{m.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

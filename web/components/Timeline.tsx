"use client";

import { useEffect, useLayoutEffect, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ProjectVisual from "@/components/ProjectVisual";
import { ArrowUpRight } from "@/components/Icons";
import Title from "@/components/Title";
import { useLang } from "@/lib/i18n";
import { palette, startGradient } from "@/lib/liveGradient";
import { morphName, setOrigin, useOrigin, type Place } from "@/lib/morph";
import { PROJECT_LIGHT, STOPS, type Stop } from "@/lib/timeline";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const YEARS = [...new Set(STOPS.map((s) => s.year))].map((year) => ({
  year,
  stops: STOPS.map((s, i) => ({ s, i })).filter(({ s }) => s.year === year),
}));
const COLORS = STOPS.map((s) => palette(PROJECT_LIGHT[s.slug]));

function Figure({ s, wide = false }: { s: Stop; wide?: boolean }) {
  const { t } = useLang();
  return (
    <div className={`absolute text-white ${wide ? "left-[5%] top-[9%] w-[34%]" : "inset-x-[7%] top-[7%]"}`}>
      <p className={`display whitespace-nowrap leading-none ${wide ? "text-[clamp(36px,7cqw,72px)]" : "text-[clamp(40px,14cqw,80px)]"}`}>
        {s.number.value}
      </p>
      <p className="mt-[0.5em] text-[clamp(15px,2cqw,18px)] leading-snug text-white/85">{t(...s.number.label)}</p>
    </div>
  );
}

function CaseLink({ s, onOpen }: { s: Stop; onOpen: () => void }) {
  const { t } = useLang();
  return (
    <Link
      href={`/work/${s.slug}`}
      onClick={onOpen}
      aria-label={`${t("Case study", "Estudo de caso")}: ${s.name}`}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-ink px-6 py-2.5 text-[15px] font-medium text-bg transition-transform hover:scale-[1.04]"
    >
      {t("Case study", "Estudo de caso")} <ArrowUpRight className="h-[1em] w-[1em]" />
    </Link>
  );
}

/* Desktop: one tile that turns into whichever project is picked. Its light melts from one project's colour to the next. */
function Stage({ active, onOpen }: { active: number; onOpen: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(active);
  const reduce = useReducedMotion();
  const s = STOPS[active];

  useEffect(() => {
    target.current = active;
  }, [active]);

  useEffect(() => {
    if (!canvas.current) return;
    const now = Float32Array.from(COLORS[target.current]);
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.09;
    return startGradient(canvas.current, {
      kind: "silk",
      seed: 3.1,
      colors: () => {
        const to = COLORS[target.current];
        for (let k = 0; k < now.length; k++) now[k] += (to[k] - now[k]) * step;
        return now;
      },
    });
  }, []);

  return (
    <Link
      href={`/work/${s.slug}`}
      onClick={onOpen}
      aria-hidden
      tabIndex={-1}
      className="relative block h-[clamp(320px,50svh,470px)] overflow-hidden rounded-[28px] border border-line bg-[#07060f] [container-type:inline-size]"
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <span className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-black/60 to-transparent" />
      <AnimatePresence initial={false}>
        <motion.div
          key={s.slug}
          className="absolute inset-0"
          initial={{ opacity: 0, y: reduce ? 0 : 44 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.55, delay: 0.12, ease: EASE } }}
          exit={{ opacity: 0, y: reduce ? 0 : -28, transition: { duration: 0.18 } }}
        >
          <Figure s={s} wide />
          <div className="absolute inset-y-0 right-0 w-[60%] [container-type:inline-size]">
            <ProjectVisual s={s} wide />
          </div>
        </motion.div>
      </AnimatePresence>
    </Link>
  );
}

/* Phones: each project carries its own tile, with a plain CSS light. */
function Tile({ s, onOpen }: { s: Stop; onOpen: () => void }) {
  const c = PROJECT_LIGHT[s.slug];
  return (
    <Link
      href={`/work/${s.slug}`}
      onClick={onOpen}
      aria-hidden
      tabIndex={-1}
      className="relative block aspect-[1/1.02] overflow-hidden rounded-[20px] border border-line [container-type:inline-size]"
      style={{ background: `linear-gradient(165deg, ${c[0]} 30%, ${c[1]} 52%, ${c[2]} 76%, ${c[3]} 100%)` }}
    >
      <Figure s={s} />
      <ProjectVisual s={s} />
    </Link>
  );
}

export default function Timeline() {
  const { t } = useLang();
  const origin = useOrigin();
  const [active, setActive] = useState(() => Math.max(0, STOPS.findIndex((x) => origin && origin.place !== "card" && x.slug === origin.slug)));
  const open = (slug: string, place: Place) => () => setOrigin({ slug, place });
  // Phones: opening a project closes the one above it. Holds the tapped row
  // where it was on screen instead of letting the page jump under the finger.
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!held.current) return;
    const { el, top } = held.current;
    held.current = null;
    window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
  }, [active]);

  const pick = (i: number, el: HTMLElement) => {
    if (i === active) return;
    held.current = { el, top: el.getBoundingClientRect().top };
    setActive(i);
  };

  const s = STOPS[active];
  return (
    <section id="timeline" className="scroll-mt-6 mx-auto max-w-[1434px] px-[clamp(12px,1.5vw,22px)] pb-28 md:pb-40">
      <Title className="mb-8 md:mb-12">{t("Projects Timeline", "Linha do tempo")}</Title>

      <div className="lg:grid lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start lg:gap-[clamp(32px,4vw,72px)]">
        <div className="relative pl-8">
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-[2px] rounded-full bg-line" />
          {YEARS.map(({ year, stops }) => (
            <div key={year} className="pb-4 last:pb-0">
              <h3 className="display pb-1 text-[clamp(1.9rem,2.6vw,2.4rem)] leading-none text-[var(--hero-accent)]">{year}</h3>
              <ol>
                {stops.map(({ s: stop, i }) => {
                  const on = i === active;
                  return (
                    <li key={stop.slug} className="max-lg:border-b max-lg:border-line max-lg:last:border-0">
                      <button
                        type="button"
                        aria-expanded={on}
                        onPointerEnter={(e) => e.pointerType === "mouse" && window.innerWidth >= 1024 && setActive(i)}
                        onFocus={(e) => e.currentTarget.matches(":focus-visible") && window.innerWidth >= 1024 && setActive(i)}
                        onClick={(e) => pick(i, e.currentTarget)}
                        className={`relative flex min-h-[54px] w-full flex-wrap items-center gap-x-4 py-2 text-left transition-colors ${
                          on ? "text-ink" : "text-ink-soft hover:text-ink"
                        }`}
                      >
                        {/* The stop on the line; the light slides to the picked one. */}
                        <span aria-hidden className="absolute -left-[28px] top-1/2 -mt-1 h-2 w-2 rounded-full bg-ink-soft" />
                        {on && (
                          <motion.span
                            layoutId="timeline-light"
                            aria-hidden
                            transition={{ type: "spring", stiffness: 380, damping: 34 }}
                            className="absolute -left-8 top-1/2 -mt-2 h-4 w-4 rounded-full bg-white shadow-[0_0_0_4px_#4b32ff,0_0_22px_7px_rgba(109,88,255,0.75)]"
                          />
                        )}
                        <span className="text-[clamp(1.5rem,2vw,1.9rem)] font-semibold leading-none tracking-[-0.03em]">{stop.name}</span>
                        <span className="text-[15px] leading-tight">
                          {t(...stop.kind)}
                          {stop.ongoing && t(", to now", ", até hoje")}
                        </span>
                      </button>
                      {on && (
                        <div className="pb-7 pt-2 lg:hidden">
                          <ViewTransition name={morphName(stop.slug, "tile")} share="case-morph" default="none">
                            <div>
                              <Tile s={stop} onOpen={open(stop.slug, "tile")} />
                            </div>
                          </ViewTransition>
                          <p className="mt-5 text-[17px] leading-relaxed">{t(...stop.line)}</p>
                          <p className="mb-5 mt-2 text-[15px] text-ink-soft">{stop.stack.join(", ")}</p>
                          <CaseLink s={stop} onOpen={open(stop.slug, "tile")} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>

        <div className="hidden lg:block">
          <ViewTransition name={morphName(s.slug, "stage")} share="case-morph" default="none">
            <div>
              <Stage active={active} onOpen={open(s.slug, "stage")} />
            </div>
          </ViewTransition>
          <div className="mt-6 flex min-h-[92px] items-start justify-between gap-10">
            <div className="max-w-[36em]">
              <p className="text-[18px] leading-snug">{t(...s.line)}</p>
              <p className="mt-2 text-[15px] text-ink-soft">{s.stack.join(", ")}</p>
            </div>
            <CaseLink s={s} onOpen={open(s.slug, "stage")} />
          </div>
        </div>
      </div>
    </section>
  );
}

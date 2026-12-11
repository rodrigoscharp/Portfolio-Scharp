"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import ProjectVisual from "@/components/ProjectVisual";
import Reveal from "@/components/Reveal";
import Silk from "@/components/Silk";
import Title from "@/components/Title";
import { ArrowUpRight } from "@/components/Icons";
import { useLang } from "@/lib/i18n";
import { morphName, setOrigin, useOrigin } from "@/lib/morph";
import { STOPS, type Stop } from "@/lib/timeline";

/* Three columns: the first and the last tile take two. */
const ORDER = ["muno", "myhub", "campo", "pixlab", "walletcore", "ponte", "athena"];
const TILES = ORDER.map((slug) => STOPS.find((s) => s.slug === slug)!);

function Tile({ s, wide }: { s: Stop; wide: boolean }) {
  const { t } = useLang();
  const year = s.ongoing ? t(`${s.year} to now`, `${s.year} até hoje`) : s.year;
  return (
    <ViewTransition name={morphName(s.slug, "grid")} share="case-morph" default="none">
      <Link
        href={`/work/${s.slug}`}
        onClick={() => setOrigin({ slug: s.slug, place: "grid" })}
        className={`group relative flex h-full flex-col overflow-hidden rounded-[clamp(16px,1.95vw,28px)] border border-line bg-black text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
          wide ? "lg:flex-row" : ""
        }`}
      >
        <Silk slug={s.slug} />
        {/* Keeps the words readable over the brightest fold. */}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent to-60%" />

        <div className={`relative p-[clamp(18px,1.8vw,28px)] ${wide ? "lg:flex lg:w-[38%] lg:shrink-0 lg:flex-col" : ""}`}>
          <div className="flex items-start justify-between gap-4">
            <h3 className={`display ${wide ? "text-[clamp(2rem,3.4vw,3.2rem)]" : "text-[clamp(2rem,2.2vw,2.2rem)]"}`}>{s.name}</h3>
            <ArrowUpRight
              className={`h-6 w-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 ${
                wide ? "lg:absolute lg:bottom-[clamp(18px,1.8vw,28px)] lg:left-[clamp(18px,1.8vw,28px)]" : ""
              }`}
            />
          </div>
          <p className="mt-2.5 text-[17px] leading-snug">
            {t(...s.kind)}
            <span className="block text-white/75">{year}</span>
          </p>
        </div>

        <div
          className={`relative min-h-[240px] flex-1 transition-transform duration-500 ease-out [container-type:inline-size] group-hover:-translate-y-2 motion-reduce:transition-none ${
            wide ? "max-lg:aspect-[16/11]" : "aspect-[16/11]"
          }`}
        >
          <ProjectVisual s={s} wide={wide} />
        </div>
      </Link>
    </ViewTransition>
  );
}

/* Every project as a tile of its own light. The tile grows into the case study. */
export default function ProjectGrid() {
  const { t } = useLang();
  const origin = useOrigin();
  return (
    <section className="mx-auto max-w-[1434px] px-[clamp(12px,1.5vw,22px)]">
      <Title as="h1" className="mb-8 md:mb-12">
        {t("Projects", "Projetos")}
      </Title>
      <ul className="grid gap-[clamp(10px,1.2vw,18px)] sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((s, i) => {
          const wide = i === 0 || i === TILES.length - 1;
          return (
            <li key={s.slug} id={s.slug} className={`scroll-mt-24 ${i === 0 ? "sm:col-span-2" : wide ? "lg:col-span-2" : ""}`}>
              <Reveal className="h-full" still={origin?.slug === s.slug} delay={(i % 3) * 0.06}>
                <Tile s={s} wide={wide} />
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Toggle3D from "@/components/Toggle3D";
import { SITE } from "@/lib/data";
import { INTRO_SECONDS, introPending, onIntroStart } from "@/lib/intro";
import { useLang } from "@/lib/i18n";

const ease = [0.22, 1, 0.36, 1] as const;

/* Entrances wait for the opening animation when it is about to play. */
const introDelay = () => (introPending() ? INTRO_SECONDS - 0.35 : 0);

/* `landed`: the opening carried the name here, so it is already in place. */
function Word({ children, i, landed }: { children: React.ReactNode; i: number; landed: boolean }) {
  return (
    <motion.span
      className="inline-block"
      initial={landed ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: introDelay() + 0.1 + i * 0.08, ease }}
    >
      {children}
    </motion.span>
  );
}

function HeroLayout({ landed }: { landed: boolean }) {
  const { t, lang } = useLang();
  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: introDelay() + delay, ease },
  });

  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1320px] flex-col justify-center px-5 pb-20 pt-28 md:px-12">
      {/* eyebrow */}
      <motion.p
        {...fade(0.05)}
        className="relative flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[clamp(11px,1vw,14px)] uppercase tracking-[0.16em] text-ink-soft"
      >
        <span className="text-ink">{t("Software engineer", "Engenheiro de software")}</span>
      </motion.p>

      {/* the name */}
      <h1
        className="display relative mt-[0.18em] text-[min(12.6vw,10.6rem)] leading-[0.84] text-ink"
        aria-label="Rodrigo Scharp"
      >
        <span className="flex items-center whitespace-nowrap" aria-hidden>
          <Word i={0} landed={landed}>R</Word>
          <Word i={1} landed={landed}>
            <Toggle3D />
          </Word>
          <Word i={2} landed={landed}>DR</Word>
          <Word i={3} landed={landed}>
            <span
              className="relative mx-[0.05em] inline-block h-[0.74em] w-[0.4em] overflow-hidden rounded-full align-baseline"
            >
              <Image src={SITE.cartoon} alt="" fill sizes="260px" priority className="object-cover" />
            </span>
          </Word>
          <Word i={4} landed={landed}>GO</Word>
        </span>
        <span
          className="flex whitespace-nowrap text-[var(--hero-accent)]"
          aria-hidden
        >
          <Word i={5} landed={landed}>SCHARP</Word>
        </span>
      </h1>

      {/* bottom row */}
      <div className="mt-[clamp(20px,3.5vw,48px)]">
        <motion.p
          {...fade(0.8)}
          className="relative max-w-[24em] text-balance text-[clamp(17px,1.8vw,26px)] leading-snug tracking-[-0.01em] font-light"
        >
          {lang === "pt" ? (
            <>
              Levo produtos <strong className="font-semibold">do zero à produção</strong>.
            </>
          ) : (
            <>
              I take products <strong className="font-semibold">from zero to production</strong>.
            </>
          )}
        </motion.p>

        <motion.div {...fade(0.95)} className="relative mt-6 flex flex-wrap gap-3 text-[clamp(14px,1.1vw,16px)]">
          <a href="#work" className="rounded-full bg-ink px-6 py-3 font-medium text-bg transition-transform hover:scale-[1.04]">
            {t("View work ↓", "Ver projetos ↓")}
          </a>
          <a
            href="#contact"
            className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-ink hover:text-bg"
          >
            {t("Let's talk", "Vamos conversar")}
          </a>
        </motion.div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { t } = useLang();
  // Bumped when the intro starts, to replay the entrances in sync with it.
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (introPending()) return onIntroStart(() => setRun(1));
  }, []);

  return (
    <section id="top" className="relative overflow-hidden">
      <HeroLayout key={run} landed={run > 0} />

      <span className="pointer-events-none absolute bottom-6 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap text-[10px] font-normal uppercase tracking-[0.9px] text-white">
        {t("Scroll ↓", "Role ↓")}
      </span>
    </section>
  );
}

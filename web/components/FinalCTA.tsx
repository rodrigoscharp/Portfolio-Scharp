"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/Reveal";
import { Switch } from "@/components/Toggle3D";
import { SITE } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { play } from "@/lib/sound";

function CopyEmail() {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(SITE.email).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        });
      }}
      className="text-[clamp(1.15rem,2vw,1.75rem)] tracking-[-0.02em] underline decoration-1 underline-offset-[0.3em] hover:opacity-70"
    >
      <span className="sr-only">{t("Copy email:", "Copiar email:")} </span>
      <span aria-live="polite">{copied ? t("Copied", "Copiado") : SITE.email}</span>
    </button>
  );
}

/* The end answers the opening: the visitor flips a switch and the page's own
   light (LiveGradient, through html[data-lit]) rises until it fills the
   screen. The contact is there either way. */
export default function FinalCTA() {
  const { t } = useLang();
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (lit) root.dataset.lit = "";
    return () => {
      delete root.dataset.lit;
    };
  }, [lit]);

  const flip = () => {
    play(lit ? "off" : "on");
    if (!lit) play("intro");
    setLit(!lit);
  };

  // "0" marks the letter the switch stands in for.
  const line = t("Interested in working together?", "Vamos construir algo juntos?");
  const words = t("INTERESTED IN WORKING T0GETHER?", "VAMOS CONSTRUIR ALG0 JUNTOS?").split(" ");

  return (
    <section
      id="contact"
      className="relative isolate flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center px-4 py-24 text-center"
    >
      <Reveal className="w-full">
        <h2 className="display mx-auto flex max-w-[15.6em] flex-wrap justify-center gap-x-[0.28em] text-[10vw] leading-[0.98] md:text-[min(6vw,6.6rem)]">
          <span className="sr-only">{line}</span>
          {words.map((w, i) => {
            const [a, b] = w.split("0");
            return (
              <span key={w} className={`flex items-center whitespace-nowrap ${i > 1 ? "text-[var(--hero-accent)]" : ""}`}>
                <span aria-hidden>{a}</span>
                {b !== undefined && (
                  <>
                    <Switch on={lit} dark onClick={flip} label={t("Turn on the light", "Acender a luz")} />
                    <span aria-hidden>{b}</span>
                  </>
                )}
              </span>
            );
          })}
        </h2>
      </Reveal>

      <Reveal delay={0.1} className="mt-[clamp(2.5rem,6vh,4.5rem)] flex flex-col items-center gap-8">
        <CopyEmail />
        <div className="flex flex-wrap items-center justify-center gap-3 text-[clamp(1rem,1.3vw,1.15rem)] font-medium">
          <a
            href={`mailto:${SITE.email}?subject=${encodeURIComponent(t("Let's work together", "Vamos trabalhar juntos"))}`}
            className="rounded-full bg-ink px-8 py-4 text-bg transition-transform hover:scale-[1.04]"
          >
            {t("Let's talk", "Vamos conversar")}
          </a>
          <a
            href={SITE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-ink/40 px-8 py-4 transition-colors hover:bg-ink hover:text-bg"
          >
            LinkedIn
          </a>
        </div>
      </Reveal>
    </section>
  );
}

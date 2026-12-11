"use client";

import { useEffect, useSyncExternalStore } from "react";
import { play, setSound, soundOn, subscribeSound, unlockSound } from "@/lib/sound";
import { useLang } from "@/lib/i18n";

const UI = "a,button,[role=switch],[data-cursor=hover]";

/* Page-wide sound: turns on with the first gesture, and answers hover and click
   of anything interactive. Case studies open and close with a sound of their own,
   to go with the tile that grows into the page. */
export default function SoundFX() {
  useEffect(() => {
    const first = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
      unlockSound();
    };
    let over: Element | null = null;
    const enter = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest(UI) ?? null;
      if (el && el !== over && e.pointerType === "mouse") play("hover");
      over = el;
    };
    // Switches, the sound toggle and [data-sound-own] play their own sound.
    const click = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest(UI);
      if (!el || el.matches("[role=switch],[data-sound-toggle],[data-sound-own]")) return;
      play(el.matches('a[href^="/work/"]') ? "open" : el.matches('article a[href^="/#"], article a[href^="/work#"], article a[href="/work"]') ? "close" : "click");
    };
    window.addEventListener("pointerdown", first, true);
    window.addEventListener("keydown", first, true);
    window.addEventListener("pointerover", enter);
    window.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("pointerdown", first, true);
      window.removeEventListener("keydown", first, true);
      window.removeEventListener("pointerover", enter);
      window.removeEventListener("click", click, true);
    };
  }, []);

  return null;
}

/* Header button: four bars that dance while sound is on. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const { t } = useLang();
  return (
    <button
      type="button"
      data-sound-toggle
      aria-pressed={on}
      aria-label={on ? t("Mute sound", "Desligar som") : t("Turn sound on", "Ligar som")}
      onClick={() => {
        setSound(!on);
        if (!on) play("on");
      }}
      // The padding is there to be clicked; the margin gives its room back.
      className={`-m-2.5 inline-flex h-9 items-center gap-[2.5px] p-2.5 transition-opacity hover:opacity-60 ${className}`}
    >
      {[60, 100, 45, 80].map((h, i) => (
        <span
          key={i}
          className={`h-full w-[2px] rounded-full bg-current transition-[scale] duration-300 ${on ? "animate-[sound-bar_1.4s_ease-in-out_infinite] motion-reduce:animate-none" : ""}`}
          style={{ scale: `1 ${on ? h / 100 : 0.22}`, animationDelay: `${i * -0.35}s` }}
        />
      ))}
    </button>
  );
}

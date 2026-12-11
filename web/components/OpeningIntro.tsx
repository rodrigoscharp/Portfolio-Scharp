"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { introDone, introPending, markIntroSeen, startIntro } from "@/lib/intro";
import { palette, startGradient } from "@/lib/liveGradient";
import { play, setSound } from "@/lib/sound";
import css from "./OpeningIntro.module.css";

/* Opening: a dark room with Rodrigo's name barely visible. The "O" is a light
   switch, and the pointer is a torch. Flipping the switch raises the site's
   light behind the name, the name lights up, travels to its place in the hero
   and the cover fades: the hero underneath has the same name in the same spot,
   so there is no cut. With `gate` it waits for the visitor to flip the switch
   (browsers block sound until a click); without it the switch flips itself. */

const VIOLET = palette(["#000000", "#12066b", "#3a22ff", "#8b7dff", "#f1edff"]);
const ORANGE = palette(["#09090d", "#3d1204", "#ff5a1f", "#ff9a5c", "#fff0dd"]);
const EMBER = 0.34; // the faint light on the floor while the room is dark

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

export default function OpeningIntro({ gate = false }: { gate?: boolean }) {
  // Rendered from the server so it covers the page before the first paint; CSS
  // only shows it when the inline script in the layout marked the intro pending.
  const [show, setShow] = useState(true);
  const [entered, setEntered] = useState(!gate);
  const [lit, setLit] = useState(false);
  const [pt, setPt] = useState(false);
  const cover = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const level = useRef(EMBER);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(1);

  useEffect(() => {
    if (!introPending()) {
      const off = window.requestAnimationFrame(() => setShow(false));
      return () => window.cancelAnimationFrame(off);
    }
    markIntroSeen();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    // Keeps the cover up past the inline script's safety timeout while waiting.
    if (gate) root.classList.add("intro-gate");
    const stop = canvas.current
      ? startGradient(canvas.current, { kind: "wave", colors: () => (gate ? VIOLET : ORANGE), level: () => level.current })
      : undefined;
    let id = 0;
    try {
      const l = localStorage.getItem("lang");
      id = window.requestAnimationFrame(() =>
        setPt(l === "pt" || (!l && navigator.language.toLowerCase().startsWith("pt"))),
      );
    } catch {}
    return () => {
      window.cancelAnimationFrame(id);
      stop?.();
    };
  }, [gate]);

  // The torch: each line's text is painted with a spot of light at the pointer.
  useEffect(() => {
    if (lit) return;
    const move = (e: PointerEvent) => {
      title.current?.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [lit]);

  useEffect(() => {
    if (!entered || !introPending()) return;
    const root = document.documentElement;
    let off = false;
    let skip = () => {};
    const skipped = new Promise<void>((r) => (skip = r));
    window.addEventListener("pointerdown", skip, { once: true });

    (async () => {
      if (!gate) await wait(500);
      if (off) return;
      root.style.overflow = "hidden";
      if (gate) window.scrollTo({ top: 0, behavior: "instant" });
      startIntro();
      setLit(true);
      play("on");
      play("intro");
      level.current = 1.9;
      await Promise.race([wait(1150), skipped]);
      if (off) return;

      // To the hero: the name moves onto the hero's own, the light settles to the page's.
      play("whoosh");
      level.current = 1;
      const from = title.current?.getBoundingClientRect();
      const to = document.querySelector("#top h1")?.getBoundingClientRect();
      const ease = [0.7, 0, 0.15, 1] as const;
      if (from && to) {
        animate(x, to.left - from.left, { duration: 0.8, ease });
        animate(y, to.top - from.top, { duration: 0.8, ease });
      }
      await wait(to ? 820 : 350);
      if (off) return;
      if (cover.current) cover.current.style.pointerEvents = "none";
      await animate(opacity, 0, { duration: 0.45, ease: "easeOut" });
      if (off) return;
      root.style.overflow = "";
      root.classList.remove("intro-pending", "intro-gate");
      introDone();
      setShow(false);
    })();

    return () => {
      off = true;
      window.removeEventListener("pointerdown", skip);
      root.style.overflow = "";
    };
  }, [entered, gate, x, y, opacity]);

  const enter = (sound: boolean) => {
    if (entered) return;
    setSound(sound);
    setEntered(true);
  };

  // The cover sits last in the document: bring the first Tab to its switch
  // instead of to the page hidden behind.
  useEffect(() => {
    if (entered) return;
    const tab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !introPending() || cover.current?.contains(document.activeElement)) return;
      e.preventDefault();
      cover.current?.querySelector("button")?.focus();
    };
    window.addEventListener("keydown", tab);
    return () => window.removeEventListener("keydown", tab);
  }, [entered]);

  if (!show) return null;

  return (
    <motion.div ref={cover} className={`${css.cover} ${gate ? "" : css.warm} ${lit ? css.lit : ""}`} style={{ opacity }}>
      <canvas ref={canvas} aria-hidden className={css.light} />

      <div className={css.room}>
        <motion.div ref={title} className={css.name} style={{ x, y }}>
          <span className={css.line} data-line>
            <span aria-hidden>R</span>
            {/* data-sound-toggle: the page-wide sound unlock leaves these clicks to us */}
            <button
              type="button"
              data-sound-toggle
              tabIndex={gate ? 0 : -1}
              aria-label={pt ? "Acender a luz e entrar com som" : "Turn on the light and enter with sound"}
              className={css.toggle}
              onClick={() => enter(true)}
            >
              <span className={css.well} />
              <span className={css.knob} />
            </button>
            <span aria-hidden>DR</span>
            <span aria-hidden className={css.box}>
              <span className={css.photo} />
            </span>
            <span aria-hidden>GO</span>
          </span>
          <span aria-hidden className={`${css.line} ${css.second}`} data-line>
            <span>SCHARP</span>
          </span>
        </motion.div>

        {gate && (
          <div className={css.hint}>
            <button type="button" data-sound-toggle tabIndex={-1} className={css.enter} onClick={() => enter(true)}>
              {pt ? "Acenda a luz" : "Turn on the light"}
            </button>
            <button type="button" data-sound-toggle className={css.mute} onClick={() => enter(false)}>
              {pt ? "ou entre sem som" : "or enter without sound"}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

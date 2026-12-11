"use client";

import { useEffect, useRef } from "react";

const CLICKABLE = "a,button,[role=switch],[data-cursor=hover],label,summary";
const TEXT = "input,textarea,[contenteditable=true]";

/* The site's cursor: a folded-paper arrow, violet on one face and indigo on
   the other. Over anything clickable it lights up and leans in. Mouse only;
   text fields keep the native caret. Moves by writing styles directly, so a
   mouse move never renders React. The arrow's tip is the click point. */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = el.current;
    if (!cursor || !window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;

    const hide = () => {
      cursor.dataset.on = "0";
      root.classList.remove("has-cursor");
    };
    const move = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (e.pointerType !== "mouse" || t?.closest(TEXT)) return hide();
      cursor.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      cursor.dataset.on = "1";
      cursor.dataset.hot = t?.closest(CLICKABLE) ? "1" : "0";
      root.classList.add("has-cursor");
    };
    const down = () => (cursor.dataset.down = "1");
    const up = () => (cursor.dataset.down = "0");

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    root.addEventListener("pointerleave", hide);
    // Embedded scenes (the Orbz stage) report pointer moves the page can't see.
    window.addEventListener("cursor-hide", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("pointerleave", hide);
      window.removeEventListener("cursor-hide", hide);
    };
  }, []);

  return (
    <div ref={el} aria-hidden className="cursor-arrow">
      <svg width="32" height="32" viewBox="0 0 32 32">
        <path className="cursor-edge" d="M3 3 L28 13 L16.5 16.5 L13 28 Z" />
        <path className="cursor-face" d="M3 3 L28 13 L16.5 16.5 Z" />
        <path className="cursor-fold" d="M3 3 L16.5 16.5 L13 28 Z" />
      </svg>
    </div>
  );
}

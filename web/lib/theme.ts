import { flood, flooding } from "@/lib/flood";

/* Light and dark mode. Dark is the default; light sets <html data-theme="light">
   and is remembered in localStorage. */

export const isDark = () => document.documentElement.dataset.theme !== "light";

export function subscribeTheme(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

/* The letters of the name give way as the wave passes: pushed out of the switch
   going light, drawn towards it going dark. */
function knock(lamp: Element, x: number, y: number, dark: boolean) {
  const letters = [...(lamp.closest("h1")?.querySelectorAll(":scope > span > span") ?? [])].filter((l) => !l.contains(lamp));
  for (const l of letters) {
    const r = l.getBoundingClientRect();
    const dx = r.left + r.width / 2 - x;
    const dy = r.top + r.height / 2 - y;
    const far = Math.hypot(dx, dy) || 1;
    const push = (dark ? -1 : 1) * Math.max(6, 22 - far * 0.02);
    l.animate(
      {
        translate: ["0 0", `${(dx / far) * push}px ${(dy / far) * push}px`, "0 0"],
        easing: ["cubic-bezier(.2,.8,.3,1)", "cubic-bezier(.3,1.3,.5,1)", "linear"],
        offset: [0, 0.28, 1],
      },
      { duration: 900, delay: dark ? Math.max(350, 900 - far * 0.45) : 260 + far * 0.35 },
    );
  }
}

/** Switches mode with the wave of light. Returns false if one is still running. */
export function toggleTheme(lamp: Element): boolean {
  if (flooding()) return false;
  const root = document.documentElement;
  const dark = !isDark();
  const apply = () => {
    if (dark) delete root.dataset.theme;
    else root.dataset.theme = "light";
    try {
      localStorage.setItem("site-theme", dark ? "dark" : "light");
    } catch {}
  };
  const r = lamp.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !flood(x, y, dark, apply)) apply();
  else knock(lamp, x, y, dark);
  return true;
}

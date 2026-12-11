"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { warm } from "@/lib/flood";
import { play } from "@/lib/sound";
import { isDark, subscribeTheme, toggleTheme } from "@/lib/theme";

type SwitchProps = {
  on: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  label: string;
  /** A lamp: dark when off, white when on, for a page that turns violet with it. */
  dark?: boolean;
};

/* Inline "O" replacement: a chunky 3D switch sized in em so it tracks the display type.
   It is a block centered by the row's flex, not baseline-aligned: Safari puts the
   baseline of an empty button lower than Chrome, which pushed the switch down on iOS. */
export function Switch({ on, onClick, label, dark = false }: SwitchProps) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`relative mx-[0.04em] block h-[0.74em] w-[1.6em] shrink-0 -translate-y-[0.045em] cursor-pointer rounded-full ${dark && !on ? "switch-off" : ""}`}
      style={{
        background: on
          ? dark
            ? "linear-gradient(180deg,#ffffff,#d6d0ff)"
            : "linear-gradient(180deg,#8b7dff 0%,#4b32ff 100%)"
          : dark
            ? "linear-gradient(180deg,#34343f,#1b1b22)"
            : "linear-gradient(180deg,#c9c3ff 0%,#a39aee 100%)",
        boxShadow: dark && !on ? undefined :
          "inset 0 0.03em 0.05em rgba(255,255,255,.55), inset 0 -0.04em 0.06em rgba(20,10,110,.35), 0 0.05em 0.09em rgba(60,40,220,.4)",
        transition: "background .35s ease",
      }}
    >
      <span
        className="absolute inset-[0.06em] rounded-full"
        style={{
          background: on
            ? dark
              ? "linear-gradient(90deg,#e4e0ff,#ffffff)"
              : "linear-gradient(90deg,#6a58ff 0%,#3a23e0 100%)"
            : dark
              ? "#0c0c10"
              : "linear-gradient(90deg,#b5adf7 0%,#938ae0 100%)",
          boxShadow: `inset 0 0.05em 0.09em rgba(20,10,90,${dark && on ? 0.18 : 0.45})`,
          transition: "background .35s ease",
        }}
      />
      <motion.span
        className="absolute left-[0.1em] top-[0.09em] h-[0.56em] w-[0.56em] rounded-full"
        animate={{ x: on ? "0.86em" : "0em" }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        style={{
          background:
            dark && on
              ? "radial-gradient(circle at 35% 30%,#8b7dff 0%,#4b32ff 60%,#3a22ff 100%)"
              : "radial-gradient(circle at 35% 30%,#ffffff 0%,#f1f1f1 55%,#d7d7d7 100%)",
          boxShadow:
            "0 0.05em 0.09em rgba(10,0,60,.45), inset 0 -0.03em 0.05em rgba(0,0,0,.12)",
        }}
      />
    </motion.button>
  );
}

/* The switch in the hero's name. On = dark mode, the default. */
export default function Toggle3D() {
  const on = useSyncExternalStore(subscribeTheme, isDark, () => true);
  return (
    <span className="contents" onPointerEnter={warm} onFocus={warm}>
      <Switch
        on={on}
        label="Dark mode"
        onClick={(e) => {
          if (toggleTheme(e.currentTarget)) play(on ? "off" : "on");
        }}
      />
    </span>
  );
}

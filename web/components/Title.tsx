"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

const SIZE = {
  /** A section of the home page. */
  lg: "text-[clamp(2.1rem,8.6vw,3.6rem)] md:text-[clamp(3.6rem,6.2vw,6.2rem)]",
  /** A section of any other page. */
  md: "text-[clamp(1.9rem,4vw,3.6rem)]",
  /** A long line. */
  sm: "text-[clamp(1.7rem,2.9vw,2.8rem)] leading-[1.12]!",
};

type Props = {
  children: React.ReactNode;
  size?: keyof typeof SIZE;
  as?: "h1" | "h2";
  className?: string;
};

/* Every section title on the site. The word starts unlit and a light crosses
   it the first time it is seen (.title-light in globals.css). */
export default function Title({ children, size = "lg", as: Tag = "h2", className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <Tag ref={ref} data-seen={seen || undefined} className={`display title-light text-balance ${SIZE[size]} ${className}`}>
      {children}
    </Tag>
  );
}

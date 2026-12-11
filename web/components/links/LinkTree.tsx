"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { INTRO_SECONDS, introPending } from "@/lib/intro";
import { LINK_CARDS, LINK_COUPONS, LINK_PROFILE, LINK_SOCIALS, type Coupon, type LinkCard } from "@/lib/links";
import { palette, startGradient } from "@/lib/liveGradient";
import { PROJECT_LIGHT } from "@/lib/timeline";

const EASE = [0.22, 1, 0.36, 1] as const;

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const PAGE_LIGHT = palette(["#000000", "#12066b", "#3a22ff", "#8b7dff", "#f1edff"]);
/* Which project's light (lib/timeline.ts) each card gets, and its folds. */
const CARD_LIGHT: Record<string, { slug: string; seed: number }> = {
  about: { slug: "myhub", seed: 1.3 },
  muno: { slug: "muno", seed: 2.2 },
  myhub: { slug: "myhub", seed: 4.4 },
};

/** The site's living light: the page's wave, or a card's silk. */
function Light({ id }: { id?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    if (!id) return startGradient(ref.current, { kind: "wave", colors: () => PAGE_LIGHT, level: () => 0.6 });
    const { slug, seed } = CARD_LIGHT[id] ?? CARD_LIGHT.about;
    const colors = palette(PROJECT_LIGHT[slug]);
    return startGradient(ref.current, { kind: "silk", colors: () => colors, seed });
  }, [id]);
  return <canvas ref={ref} className="lt-light" aria-hidden />;
}

function Arrow() {
  return (
    <svg className="lt-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** Pressable card, with a short haptic tick on Android. */
function Card({ card, className, children }: { card: LinkCard; className: string; children: ReactNode }) {
  const external = !card.href.startsWith("https://rodrigoscharp.com");
  return (
    <motion.a
      href={card.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`lt-card ${className}`}
      variants={item}
      whileTap={{ scale: 0.97 }}
      onPointerDown={() => navigator.vibrate?.(8)}
    >
      <Light id={card.id} />
      {children}
      <Arrow />
    </motion.a>
  );
}

function FeaturedCard({ card }: { card: LinkCard }) {
  return (
    <Card card={card} className="lt-featured">
      {card.image && (
        <span className="lt-photo" aria-hidden>
          <Image src={card.image} alt="" fill sizes="320px" priority draggable={false} />
        </span>
      )}
      <span className="lt-shade" aria-hidden />
      <span className="lt-display lt-featured__title">
        {card.title}
        <span>?</span>
      </span>
      <span className="lt-sub">{card.subtitle}</span>
    </Card>
  );
}

function ProductCard({ card }: { card: LinkCard }) {
  return (
    <Card card={card} className="lt-product">
      <span className="lt-shade" aria-hidden />
      <span className="lt-display lt-product__title">{card.title}</span>
      <span className="lt-sub">{card.subtitle}</span>
      {card.image && (
        <span className="lt-phone" aria-hidden>
          <span className="lt-phone__screen">
            <Image src={card.image} alt="" fill sizes="(max-width: 480px) 45vw, 200px" draggable={false} />
          </span>
        </span>
      )}
    </Card>
  );
}

const SOCIAL_ICONS: Record<(typeof LINK_SOCIALS)[number]["id"], ReactNode> = {
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-3.93v-11Z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23 7.2a3.6 3.6 0 0 0-2.5-2.6C18.3 4 12 4 12 4s-6.3 0-8.5.6A3.6 3.6 0 0 0 1 7.2 37 37 0 0 0 .5 12a37 37 0 0 0 .5 4.8 3.6 3.6 0 0 0 2.5 2.6C5.7 20 12 20 12 20s6.3 0 8.5-.6a3.6 3.6 0 0 0 2.5-2.6 37 37 0 0 0 .5-4.8 37 37 0 0 0-.5-4.8ZM9.7 15.1V8.9L15.2 12l-5.5 3.1Z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
};

/* Partner coupon: the name opens the store, the code copies itself. */
function CouponRow({ c }: { c: Coupon }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  return (
    <li className="lt-coupon">
      <a href={c.href} target="_blank" rel="noopener noreferrer" className="lt-coupon__info">
        <span className="lt-display lt-coupon__brand">{c.brand}</span>
        <span className="lt-coupon__what">{c.what}</span>
      </a>
      <button type="button" className="lt-coupon__code" onClick={copy} aria-label={`Copiar cupom ${c.code}`}>
        <span aria-live="polite">{copied ? "Copiado" : c.code}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {copied ? <path d="m5 13 5 5 9-11" /> : <path d="M9 9h10v11H9zM15 9V4H5v11h4" />}
        </svg>
      </button>
    </li>
  );
}

function Socials() {
  return (
    <motion.ul className="lt-socials" variants={item}>
      {LINK_SOCIALS.map((s) => (
        <li key={s.id}>
          <a
            href={s.href}
            target={s.id === "email" ? undefined : "_blank"}
            rel={s.id === "email" ? undefined : "noopener noreferrer"}
            className="lt-social"
            aria-label={s.label}
          >
            {SOCIAL_ICONS[s.id]}
          </a>
        </li>
      ))}
    </motion.ul>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title: LINK_PROFILE.name, url: LINK_PROFILE.shareUrl };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Share sheet dismissed: nothing to do.
    }
  };

  return (
    <button type="button" className="lt-share" onClick={share} aria-label="Compartilhar página">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </svg>
      <span className={`lt-toast ${copied ? "is-on" : ""}`} role="status">
        {copied ? "Link copiado" : ""}
      </span>
    </button>
  );
}

export default function LinkTree() {
  const [featured, ...products] = LINK_CARDS;

  return (
    <main className="lt">
      <div className="lt-bg" aria-hidden>
        <Light />
      </div>

      <motion.div
        className="lt-shell"
        variants={list}
        initial="hidden"
        animate="show"
        // Cards come in right after the opening animation when it plays.
        transition={{ staggerChildren: 0.08, delayChildren: introPending() ? INTRO_SECONDS - 0.35 : 0.15 }}
      >
        <motion.header className="lt-top" variants={item}>
          <span className="lt-mark">{LINK_PROFILE.name}</span>
          <ShareButton />
        </motion.header>

        <nav className="lt-cards" aria-label="Links">
          <FeaturedCard card={featured} />
          <motion.div className="lt-duo" variants={list}>
            {products.map((p) => (
              <ProductCard key={p.id} card={p} />
            ))}
          </motion.div>
        </nav>

        <motion.section className="lt-coupons" variants={item}>
          <h2 className="lt-label">Cupons de desconto</h2>
          <ul>
            {LINK_COUPONS.map((c) => (
              <CouponRow key={c.id} c={c} />
            ))}
          </ul>
        </motion.section>

        <Socials />

        <motion.footer className="lt-foot" variants={item}>
          <span>© {new Date().getFullYear()} Rodrigo Scharp</span>
        </motion.footer>
      </motion.div>
    </main>
  );
}

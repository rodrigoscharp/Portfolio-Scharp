import { useState } from "react";

/* Which tile the visitor opened a case study from: that tile
   and the case study's top share a view-transition name. Kept outside React so
   the way back can find it; empty on a fresh page load. */

export type Place = "card" | "stage" | "tile" | "grid";
export type Origin = { slug: string; place: Place };

let origin: Origin | null = null;

export const setOrigin = (o: Origin) => void (origin = o);

/** The origin as it was when the component mounted. */
export const useOrigin = () => useState(() => origin)[0];

/* Fixed for the life of a tile. The timeline has one stage for every project,
   and a project can also have a card, so each place gets names of its own. */
export const morphName = (slug: string, place: Place) => (place === "stage" ? "case-stage" : `case-${place}-${slug}`);

/** The name the top of a case study takes. */
export const topName = (o: Origin | null, slug: string) => morphName(slug, o?.slug === slug ? o.place : "card");

/** Where "back" leads from a case study. */
export const backHref = (o: Origin | null, slug: string) =>
  o?.slug !== slug ? "/work" : o.place === "grid" ? `/work#${slug}` : o.place === "card" ? `/#case-${slug}` : "/#timeline";

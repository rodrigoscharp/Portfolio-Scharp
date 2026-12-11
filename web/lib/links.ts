/* Content for the link-in-bio page (links.rodrigoscharp.com). Add new cards here. */

const UTM = "utm_source=instagram&utm_medium=bio&utm_campaign=links";

export type LinkCard = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: "featured" | "product";
  image?: string;
};

export const LINK_PROFILE = {
  name: "Rodrigo Scharp",
  role: "Engenheiro de software Java",
  bio: "Founder da Muno e do MyHub · Tech Lead na Prefeitura de Ubatuba",
  shareUrl: "https://links.rodrigoscharp.com",
};

export const LINK_SOCIALS = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/rodrigoscharp" },
  { id: "github", label: "GitHub", href: "https://github.com/rodrigoscharp" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@rodrigoscharp" },
  { id: "email", label: "E-mail", href: "mailto:contato@rodrigoscharp.com" },
] as const;

export const LINK_CARDS: LinkCard[] = [
  {
    id: "about",
    kind: "featured",
    title: "Quem é o Rodrigo",
    subtitle: "Da primeira linha de código a C-Level em 3 anos",
    href: `https://rodrigoscharp.com?${UTM}`,
    image: "/images/rodrigo-portrait.jpg",
  },
  {
    id: "muno",
    kind: "product",
    title: "Muno",
    subtitle: "PDV e cardápio digital para restaurantes",
    href: `https://munoapp.com.br?${UTM}`,
    image: "/images/muno-iphone-app.jpg",
  },
  {
    id: "myhub",
    kind: "product",
    title: "MyHub",
    subtitle: "Sua rotina inteira em um só lugar",
    href: `https://usemyhub.com?${UTM}`,
    image: "/images/myhub-iphone-app.jpg",
  },
];

/* Discount coupons from partners. Every code is the same: my surname. */
export type Coupon = {
  id: string;
  brand: string;
  what: string;
  code: string;
  href: string;
};

export const LINK_COUPONS: Coupon[] = [
  {
    id: "rocketseat",
    brand: "Rocketseat",
    what: "Cursos e formações de programação",
    code: "SCHARP",
    href: "https://www.rocketseat.com.br/oferta/influencer/v2/scharp",
  },
  {
    id: "minimal",
    brand: "Minimal Club",
    what: "Roupas básicas masculinas",
    code: "SCHARP",
    href: "https://minimalclub.com.br",
  },
];

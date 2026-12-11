/* The projects timeline on the home page, newest first. Numbers and facts come
   from lib/caseStudies.ts; text is [English, Portuguese]. */

type Text = [string, string];

export type Stop = {
  slug: string;
  name: string;
  year: string;
  /** Still running: shown as "2025 → now". */
  ongoing?: boolean;
  /** What it is, in two or three words. */
  kind: Text;
  line: Text;
  stack: string[];
  number: { value: string; label: Text };
  /** Screens for products, or the path data takes for back-end work. */
  screens?: { desktop: string; phone: string };
  flow?: Text[];
};

/* Each project's light, dark to hot. */
export const PROJECT_LIGHT: Record<string, string[]> = {
  muno: ["#0d0504", "#6b1605", "#ff4d12", "#ff9d45", "#ffe9c2"],
  myhub: ["#07060f", "#1a0d7a", "#4b32ff", "#9d8dff", "#efeaff"],
  campo: ["#040a06", "#06451f", "#0fae45", "#6be86f", "#e9ffc9"],
  ponte: ["#0d0508", "#6b0f38", "#f0336f", "#ff8fa8", "#ffe9e4"],
  pixlab: ["#03090c", "#063a4d", "#0a94c2", "#5fd4f0", "#e2fbff"],
  athena: ["#0c0803", "#5c3305", "#f08c0b", "#ffc857", "#fff4d0"],
  walletcore: ["#0a0410", "#43106b", "#a62bf0", "#dd8dff", "#f9e8ff"],
};

export const STOPS: Stop[] = [
  {
    slug: "campo",
    name: "Campo",
    year: "2026",
    kind: ["Franchise consultant", "Consultor de franquias"],
    line: [
      "A virtual field consultant that shows franchise networks where each store leaves money on the table.",
      "Um consultor de campo virtual que mostra às redes de franquia onde cada loja deixa dinheiro na mesa.",
    ],
    stack: ["Java 21", "Spring Boot 4", "PostgreSQL", "Next.js 15"],
    number: { value: "13/13", label: ["planted problems found in the engine's tests", "problemas plantados encontrados nos testes do motor"] },
    screens: { desktop: "/images/campo-desktop-app.jpg", phone: "/images/campo-iphone-app.jpg" },
  },
  {
    slug: "myhub",
    name: "MyHub",
    year: "2026",
    kind: ["Productivity SaaS", "SaaS de produtividade"],
    line: [
      "A productivity SaaS that runs a whole routine in one place, and that AI agents can read and write.",
      "Um SaaS de produtividade que roda uma rotina inteira em um só lugar, e que agentes de IA conseguem ler e escrever.",
    ],
    stack: ["Next.js 16", "TypeScript", "Drizzle ORM", "Neon Postgres"],
    number: { value: "8", label: ["modules behind one dashboard", "módulos atrás de um único dashboard"] },
    screens: { desktop: "/images/myhub-desktop-app.jpg", phone: "/images/myhub-iphone-app.jpg" },
  },
  {
    slug: "muno",
    name: "Muno",
    year: "2025",
    kind: ["Restaurant platform", "Plataforma para restaurantes"],
    ongoing: true,
    line: [
      "My startup: a POS, digital menu and delivery platform that takes restaurants off paper.",
      "Minha startup: PDV, cardápio digital e delivery que tiram os restaurantes do papel.",
    ],
    stack: ["Next.js 16", "TypeScript", "Prisma 6", "PostgreSQL 17"],
    number: { value: "120+", label: ["restaurants on one deploy", "restaurantes em um único deploy"] },
    screens: { desktop: "/images/muno-desktop.jpg", phone: "/images/muno-iphone-app.jpg" },
  },
  {
    slug: "pixlab",
    name: "PixLab",
    year: "2025",
    kind: ["Payments lab", "Laboratório de pagamentos"],
    line: [
      "A chaos lab proving that every cent of a Pix or boleto payment is credited exactly once.",
      "Um laboratório de caos que prova que cada centavo de um Pix ou boleto é creditado exatamente uma vez.",
    ],
    stack: ["Java 25", "Spring Batch 6", "RabbitMQ 4", "k6"],
    number: { value: "16.5 ms", label: ["p99 at 500 req/s with 30% redeliveries", "p99 a 500 req/s com 30% de reentregas"] },
    flow: [["Webhook, polling or file", "Webhook, polling ou arquivo"], ["One inbox, UNIQUE", "Uma inbox, UNIQUE"], ["Balanced ledger", "Ledger equilibrado"]],
  },
  {
    slug: "walletcore",
    name: "WalletCore",
    year: "2025",
    kind: ["Digital wallet API", "API de carteira digital"],
    line: [
      "A digital wallet API whose transfers can't run twice, can't deadlock and always balance.",
      "Uma API de carteira digital em que a transferência não roda duas vezes, não trava e sempre fecha a conta.",
    ],
    stack: ["Java 21", "Spring Security 6", "RabbitMQ", "Redis"],
    number: { value: "0", label: ["sum of every ledger entry, always", "soma de todos os lançamentos, sempre"] },
    flow: [["Transfer", "Transferência"], ["Ordered locks", "Locks em ordem"], ["Double entry", "Partidas dobradas"]],
  },
  {
    slug: "ponte",
    name: "PONTE",
    year: "2024",
    kind: ["Voice for autistic children", "Voz para crianças autistas"],
    line: [
      "A voice for non-verbal autistic children: a symbol board that speaks and works offline.",
      "Uma voz para crianças autistas não verbais: uma prancha de símbolos que fala e funciona offline.",
    ],
    stack: ["Java 17", "Spring Boot 3.4", "PWA", "Web Speech"],
    number: { value: "0", label: ["symbols ever moved on a child's grid", "símbolos movidos na grade de uma criança, nunca"] },
    flow: [["Child taps a symbol", "Criança toca no símbolo"], ["Board saved offline", "Prancha salva offline"], ["The app speaks", "O app fala"]],
  },
  {
    slug: "athena",
    name: "Athena",
    year: "2024",
    kind: ["Order matching engine", "Motor de ordens"],
    line: [
      "A multi-asset order matching engine where every architecture decision is enforced by tests.",
      "Um motor de casamento de ordens em que cada decisão de arquitetura é garantida por testes.",
    ],
    stack: ["Java 21", "LMAX Disruptor", "Kafka", "gRPC"],
    number: { value: "14", label: ["architecture rules gating every build", "regras de arquitetura barrando cada build"] },
    flow: [["Order in", "Ordem entra"], ["Ring buffer, one writer", "Ring buffer, um só escritor"], ["Event log", "Log de eventos"]],
  },
];

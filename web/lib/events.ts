export type EventSlide = {
  slug: string;
  title: string;
  place: string;
  date: string;
  text: string;
  image: string;
  focus: string;
  accent: string;
  ink: string;
};

/* Every event wears the site's colours. */
export const LOOK = { accent: "#c3bbff", ink: "#f5f5f7" };

/* order = newest first, as on the previous site */
const LIST: Omit<EventSlide, keyof typeof LOOK>[] = [
  {
    slug: "aws-summit",
    title: "AWS Summit",
    place: "São Paulo",
    date: "October 2026",
    text: "AWS Summit São Paulo: cloud, AI and the Brazilian developer community.",
    image: "/images/events/aws-summit-sp-2026.jpg",
    focus: "50% 50%",
  },
  {
    slug: "codecon",
    title: "CODECON",
    place: "Curitiba",
    date: "August 2026",
    text: "CODECON Summit '26: connecting with Brazil's developer community.",
    image: "/images/events/codecon-summit-curitiba-2026.jpg",
    focus: "50% 62%",
  },
  {
    slug: "web-summit",
    title: "Web Summit",
    place: "Rio de Janeiro",
    date: "June 2026",
    text: "Web Summit Rio: attended at GitHub's invitation, representing MUNO as Founder.",
    image: "/images/events/web-summit-rio-2026.jpg",
    focus: "50% 55%",
  },
  {
    slug: "geopixel",
    title: "GeoPixel",
    place: "São José dos Campos",
    date: "May 2026",
    text: "EU GEOPIXEL: debating georeferencing success cases in Brazilian cities.",
    image: "/images/events/geopixel-sjc-2026.jpg",
    focus: "50% 62%",
  },
  {
    slug: "tdc-summit",
    title: "TDC Summit",
    place: "São Paulo",
    date: "April 2026",
    text: "As Director of Technology and Innovation of Ubatuba.",
    image: "/images/events/tdc-summit-sp-2026.jpg",
    focus: "50% 58%",
  },
  {
    slug: "forum",
    title: "Fórum",
    place: "Pindamonhangaba",
    date: "April 2026",
    text: "Fórum de Cidades Digitais e Inteligentes: invited as Ubatuba's Director of Technology to the smart-cities forum.",
    image: "/images/events/forum-cidades-inteligentes-2026.jpg",
    focus: "50% 55%",
  },
  {
    slug: "smart-cities",
    title: "Smart Cities",
    place: "Curitiba",
    date: "March 2026",
    text: "As C-Level Director of Technology, alongside Ubatuba's Secretary of Technology.",
    image: "/images/events/smart-cities-curitiba-2026.jpg",
    focus: "50% 45%",
  },
  {
    slug: "microsoft",
    title: "Microsoft",
    place: "Microsoft Office",
    date: "February 2026",
    text: "AI debate: a debate on Artificial Intelligence at Microsoft's office.",
    image: "/images/events/microsoft-debate-ia-2026.jpg",
    focus: "50% 58%",
  },
  {
    slug: "feira",
    title: "Empreendedor",
    place: "São Paulo",
    date: "October 2025",
    text: "Feira do Empreendedor: attended at SEBRAE's invitation.",
    image: "/images/events/feira-empreendedor-2025.jpg",
    focus: "50% 40%",
  },
  {
    slug: "tdc-sp",
    title: "TDC SP",
    place: "São Paulo",
    date: "September 2025",
    text: "TDC São Paulo, The Developer's Conference: representing Prescon Assessoria as Junior Java Developer.",
    image: "/images/events/tdc-sp-2025.jpg",
    focus: "50% 55%",
  },
];

export const EVENTS: EventSlide[] = LIST.map((e) => ({ ...e, ...LOOK }));

export const TEASERS = [
  "Do Litoral Norte pro Brasil inteiro, um palco de cada vez.",
  "Onde tem dev reunido, eu costumo aparecer.",
  "Crachá no pescoço, café na mão e a agenda cheia.",
  "Prefeitura, startup e código: tudo passa por um palco.",
  "Networking é só conversa boa com café frio.",
  "Nem todo evento é sobre código. Alguns são sobre gente.",
  "Passei por aqui. Volta comigo?",
  "Muita palestra, pouca cadeira. Sempre.",
];

export function parseFocus(focus: string): [number, number] {
  const [x, y] = focus.split(" ").map((v) => parseFloat(v) / 100);
  return [x, y];
}

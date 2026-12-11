import type { Metadata } from "next";
import {
  Archivo,
  Doto,
  Instrument_Serif,
  Poppins,
  Space_Mono,
} from "next/font/google";
import Providers from "@/components/Providers";
import LiveGradient from "@/components/LiveGradient";
import Cursor from "@/components/Cursor";
import CommandPalette from "@/components/CommandPalette";
import SoundFX from "@/components/SoundFX";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const doto = Doto({
  variable: "--font-doto",
  preload: false,
  subsets: ["latin"],
  weight: "variable",
  axes: ["ROND"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  preload: false,
  subsets: ["latin"],
  weight: "400",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rodrigoscharp.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rodrigo Scharp — Java Back-end Engineer",
    template: "%s · Rodrigo Scharp",
  },
  description:
    "Java back-end engineer (Spring Boot, AWS, Docker), Founder & CTO at Muno App and Tech Lead at the Municipality of Ubatuba.",
  authors: [{ name: "Rodrigo Scharp", url: SITE_URL }],
  creator: "Rodrigo Scharp",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Rodrigo Scharp",
    title: "Rodrigo Scharp — Java Back-end Engineer",
    description:
      "Java back-end engineer (Spring Boot, AWS, Docker), Founder & CTO at Muno App and Tech Lead at the Municipality of Ubatuba.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rodrigo Scharp — Java Back-end Engineer",
    description:
      "Java back-end engineer, Founder & CTO at Muno App and Tech Lead at the Municipality of Ubatuba.",
  },
  alternates: { canonical: SITE_URL },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Browser auto-translate rewrites the text React animates (counters stop) and
      // breaks the display type; the site ships its own copy instead.
      translate="no"
      // Route changes jump; smooth scrolling is only for links within a page.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${poppins.variable} ${doto.variable} ${archivo.variable} ${instrumentSerif.variable} ${spaceMono.variable}`}
    >
      <head>
        <meta name="google" content="notranslate" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("site-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}try{var l=localStorage.getItem("lang");if(l==="pt"||(!l&&(navigator.language||"").toLowerCase().indexOf("pt")===0)){var d=document.documentElement;d.classList.add("lang-pending");setTimeout(function(){d.classList.remove("lang-pending")},1500)}}catch(e){}try{if(location.pathname==="/"&&sessionStorage.getItem("intro-seen")!=="1"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var r=document.documentElement;r.classList.add("intro-pending");r.classList.remove("lang-pending");setTimeout(function(){r.classList.remove("intro-pending")},6000)}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Providers>
          <LiveGradient />
          {children}
          <Cursor />
          <CommandPalette />
          <SoundFX />
        </Providers>
      </body>
    </html>
  );
}

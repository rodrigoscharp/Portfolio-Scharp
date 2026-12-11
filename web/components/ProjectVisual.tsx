"use client";

import Image from "next/image";
import { useLang } from "@/lib/i18n";
import { PROJECT_LIGHT, type Stop } from "@/lib/timeline";

/* What a project looks like: its screens, or the path its data takes. */
export default function ProjectVisual({ s, wide = false }: { s: Stop; wide?: boolean }) {
  const { t } = useLang();
  const place = wide ? "inset-x-[6%] top-1/2 -translate-y-1/2" : "inset-x-[7%] bottom-[7%]";
  if (s.screens)
    return (
      <div className={`absolute ${place}`}>
        <div className="relative aspect-[16/10] w-[94%] overflow-hidden rounded-[2.2cqw] border-[0.9cqw] border-[#0d0d10] bg-[#0d0d10] shadow-[0_4cqw_8cqw_-2cqw_rgba(0,0,0,.7)]">
          <Image src={s.screens.desktop} alt="" fill sizes="(min-width:1024px) 600px, 90vw" className="object-cover object-top" />
        </div>
        <div className="absolute -bottom-[4%] right-0 aspect-[393/852] w-[19%] overflow-hidden rounded-[2.6cqw] border-[0.7cqw] border-[#0d0d10] bg-[#0d0d10] shadow-[0_3cqw_6cqw_-1cqw_rgba(0,0,0,.7)]">
          <Image src={s.screens.phone} alt="" fill sizes="(min-width:1024px) 130px, 20vw" className="object-cover object-top" />
        </div>
      </div>
    );
  return (
    <div className={`absolute flex flex-col ${place}`}>
      {s.flow!.map((f, k) => (
        <div key={f[0]}>
          {k > 0 && <span className="flow-link ml-[6cqw] block h-[6cqw] w-[2px]" style={{ "--d": `${k * 0.5}s` } as React.CSSProperties} />}
          <div className="flex items-center gap-[2.6cqw] rounded-[2.6cqw] border border-white/15 bg-black/55 px-[3.6cqw] py-[3.2cqw] text-[max(15px,3.1cqw)] leading-tight text-white">
            <span className="h-[1.5cqw] w-[1.5cqw] shrink-0 rounded-full" style={{ background: PROJECT_LIGHT[s.slug][3] }} />
            {t(...f)}
          </div>
        </div>
      ))}
    </div>
  );
}

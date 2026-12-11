import { ArrowRight } from "lucide-react";
import Image from "next/image";
import CmsLink from "@/components/CmsLink";
import type { PublicSection } from "@/lib/types";

type Content = Extract<PublicSection, { type: "promo_rows" }>["content"];

/** Sits on the wash band that SectionRenderer or HomeSections draws around it. */
export default function PromoRows({ content: { rows } }: { content: Content }) {
  return (
    <ul className="divide-y divide-line border-y border-line not-first:mt-6">
      {rows.map((row, i) => (
        <li key={`${row.media.id}-${i}`}>
          <CmsLink href={row.link.href} className="group grid grid-cols-[6.5rem_1fr] items-center gap-5 py-5 sm:grid-cols-[11rem_minmax(0,1fr)_fit-content(14rem)] sm:gap-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-paper">
              <Image src={row.media.path} alt="" fill sizes="176px" className={row.fit === "contain" ? "object-contain p-2" : "object-cover"} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl sm:text-2xl">{row.title}</h3>
              {row.text && <p className="mt-1 text-muted">{row.text}</p>}
            </div>
            <span className="col-start-2 inline-flex min-w-0 items-center gap-2 font-medium text-olive sm:col-start-3">
              {row.link.label} <ArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </span>
          </CmsLink>
        </li>
      ))}
    </ul>
  );
}

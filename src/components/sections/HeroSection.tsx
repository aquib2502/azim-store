import { ArrowRight } from "lucide-react";
import CmsLink from "@/components/CmsLink";
import type { PublicSection } from "@/lib/types";
import HeroShowcase from "./HeroShowcase";

type Content = Extract<PublicSection, { type: "hero" }>["content"];

// One family, three voices: roman at medium weight, italic at regular, roman at regular.
const VOICE = { strong: "font-medium", italic: "font-normal text-ink/60 italic", regular: "font-normal" };

export default function HeroSection({ content }: { content: Content }) {
  const { headline, text, primary, secondary, rotateMs, products } = content;
  // More than three lines would outgrow the hero at the largest sizes.
  const largest = headline.length > 3 ? "" : "xl:text-[3.75rem] 2xl:text-[4.25rem]";
  return (
    <HeroShowcase slides={products} rotateMs={rotateMs}>
      {headline.length > 0 && (
        <h1 className={`text-[2.25rem] leading-[1.06] break-words text-ink sm:text-[2.75rem] sm:leading-[1.04] ${largest ? "md:text-6xl" : "md:text-5xl"} ${largest}`}>
          {headline.map((line, i) => (
            <span key={i} className={`block ${VOICE[line.style]}`}>{line.text}</span>
          ))}
        </h1>
      )}
      {text && <p className="mt-8 hidden max-w-[30rem] text-[1.0625rem] leading-relaxed text-muted sm:line-clamp-5">{text}</p>}
      <div className="mt-6 flex flex-wrap gap-3 sm:mt-10">
        {/* Deep olive is kept for this one button. The arrow sits in its own ruled cell, like a bookmark tab. */}
        <CmsLink
          href={primary.href}
          className="group inline-flex min-h-12 items-stretch rounded-[4px] bg-olive-deep pl-6 text-[0.9375rem] font-medium text-ivory transition-colors duration-300 hover:bg-olive"
        >
          <span className="self-center py-2">{primary.label}</span>
          <span className="ml-5 flex items-center border-l border-ivory/25 px-4">
            <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.75} />
          </span>
        </CmsLink>
        <CmsLink
          href={secondary.href}
          className="inline-flex min-h-12 items-center rounded-[4px] border border-ink/25 px-6 py-2 text-[0.9375rem] font-medium text-ink transition-colors duration-300 hover:border-ink hover:bg-ink/[0.04]"
        >
          {secondary.label}
        </CmsLink>
      </div>
    </HeroShowcase>
  );
}

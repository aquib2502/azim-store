import { ArrowRight } from "lucide-react";
import Link from "next/link";
import HeroShowcase from "./HeroShowcase";

export default function HeroSection() {
  return (
    <HeroShowcase>
      {/* One family, three voices: roman at medium weight, italic at regular, roman at regular. */}
      <h1 className="text-[2.25rem] leading-[1.06] sm:text-[2.75rem] sm:leading-[1.04] text-ink md:text-6xl xl:text-[3.75rem] 2xl:text-[4.25rem]">
        <span className="block font-medium">Islamic books,</span>
        <span className="block font-normal text-ink/60 italic">prayer caps,</span>
        <span className="block font-normal">miswak and attar</span>
      </h1>
      <p className="mt-8 hidden max-w-[30rem] sm:block text-[1.0625rem] leading-relaxed text-muted">
        Urdu books in Roman script, prayer caps in knit and fabric, sealed miswak and Dana attar.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 sm:mt-10">
        {/* Deep olive is kept for this one button. The arrow sits in its own ruled cell, like a bookmark tab. */}
        <Link
          href="/products"
          className="group inline-flex h-12 items-center rounded-[4px] bg-olive-deep pl-6 text-[0.9375rem] font-medium text-ivory transition-colors duration-300 hover:bg-olive"
        >
          Shop the collection
          <span className="ml-5 flex h-full items-center border-l border-ivory/25 px-4">
            <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.75} />
          </span>
        </Link>
        <a
          href="#categories"
          className="inline-flex h-12 items-center rounded-[4px] border border-ink/25 px-6 text-[0.9375rem] font-medium text-ink transition-colors duration-300 hover:border-ink hover:bg-ink/[0.04]"
        >
          Explore categories
        </a>
      </div>
    </HeroShowcase>
  );
}

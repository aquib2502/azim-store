import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { needOptions } from "@/lib/recommend";

export default function RecommendTeaser({ heading, text }: { heading: string; text: string }) {
  return (
    <section className="wrap py-16 wrap-anywhere sm:py-24">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="h-section">{heading}</h2>
          {text && <p className="mt-4 max-w-md text-lg text-muted">{text}</p>}
        </div>
        <ul className="border-t border-line">
          {needOptions.map((o) => (
            <li key={o.value} className="border-b border-line">
              <Link href={`/recommend?need=${o.value}`} className="group flex min-h-14 items-center justify-between gap-4 py-3 font-display text-xl hover:text-olive">
                {o.label}
                <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

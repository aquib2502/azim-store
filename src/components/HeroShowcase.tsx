"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { products } from "@/data/products";
import { getCategory } from "@/lib/catalog";

/*
 * The hero's featured product, shown in a pointed arch (a lancet window) with a product index beside it.
 * Selecting a row in the index swaps the image in the arch. Photographs fill the arch; the book scans
 * sit on a warm backdrop so they are not cropped.
 */
const slides = [
  { id: "attar", fit: "cover" as const },
  { id: "muawin", fit: "contain" as const, bg: "#d9cdb8" },
  { id: "caps-fabric", fit: "cover" as const },
  { id: "sunnaten", fit: "contain" as const, bg: "#cfd8c8" },
  { id: "momin", fit: "contain" as const, bg: "#d9cdb8" },
].map((s) => ({ ...s, product: products.find((p) => p.id === s.id)! }));

// One arch, in bounding-box units, used for both the clip and the fine outline around it.
const ROTATE_MS = 3000;
const STAR = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#7a5c24" stroke-opacity="0.16" stroke-width="1"><path d="M0 32C16 32 32 16 32 0M64 32C48 32 32 16 32 0M0 32C16 32 32 48 32 64M64 32C48 32 32 48 32 64"/></svg>',
)}")`;
const ARCH = "M0,1 L0,0.4 C0,0.22 0.26,0.08 0.5,0 C0.74,0.08 1,0.22 1,0.4 L1,1";

export default function HeroShowcase({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const current = slides[index].product;

  // Move on by itself. The timer restarts after every change, so a manual pick gets a full turn,
  // and it stays still while the hero is hovered or focused, or when motion is reduced.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [index, paused]);

  // On phones the index is a scrolling strip: keep the active tile in view without moving the page.
  useEffect(() => {
    const el = strip.current;
    const tile = el?.children[index] as HTMLElement | undefined;
    if (!el || !tile || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: tile.offsetLeft - 20, behavior: "smooth" });
  }, [index]);

  return (
    <section
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden bg-ivory text-ink lg:h-[calc(100dvh-73px)] lg:max-h-[56rem] lg:min-h-[41rem]">
      {/* A faint pointed-arch (ogee) lattice that echoes the arch, fading out toward the text side */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,transparent_0%,black_55%)]"
        style={{ backgroundImage: STAR }}
      />
      <svg width="0" height="0" aria-hidden className="absolute">
        <defs>
          <clipPath id="hero-arch" clipPathUnits="objectBoundingBox">
            <path d={`${ARCH} Z`} />
          </clipPath>
        </defs>
      </svg>

      <div className="wrap grid gap-8 py-6 sm:py-10 lg:h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16 lg:py-14">
        {/* Headline, copy and actions */}
        {/* On phones the product leads: arch, then the headline, then the product strip. */}
        <div className="plate order-2 lg:order-none" style={{ ["--i" as string]: 0 }}>{children}</div>

        <div className="contents lg:grid lg:h-full lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
          {/* The arch and its caption */}
          <div className="order-1 flex min-h-0 flex-col lg:order-none lg:h-full">
            <div className="relative mx-auto h-[24rem] w-[88%] sm:h-[34rem] sm:w-[70%] lg:mx-0 lg:h-auto lg:w-full lg:flex-1">
              <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute -inset-3 size-[calc(100%+1.5rem)]">
                <path d={ARCH} fill="none" stroke="#7a5c24" strokeOpacity="0.45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="absolute inset-0 overflow-hidden bg-sand" style={{ clipPath: "url(#hero-arch)" }}>
                {slides.map((s, i) => (
                  <Link
                    key={s.id}
                    href={`/products/${s.product.slug}`}
                    aria-hidden={i !== index}
                    tabIndex={i === index ? 0 : -1}
                    className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-out-expo ${
                      i === index ? "scale-100 opacity-100" : "pointer-events-none scale-[1.05] opacity-0"
                    }`}
                    style={s.fit === "contain" ? { backgroundColor: s.bg } : undefined}
                  >
                    <Image
                      src={s.product.image}
                      alt={i === index ? s.product.name : ""}
                      fill
                      loading={i === 0 ? "eager" : "lazy"}
                      sizes="(min-width: 1024px) 380px, 90vw"
                      className={s.fit === "cover" ? "object-cover" : "object-shadow object-contain px-[9%] pt-[22%] pb-[12%]"}
                    />
                  </Link>
                ))}
              </div>
            </div>
            <Link href={`/products/${current.slug}`} className="group mt-6 flex items-end justify-between gap-4 lg:mt-7">
              <span>
                <span className="block font-display text-xl leading-tight text-ink">{current.name}</span>
                <span className="mt-1 block text-sm text-muted">{getCategory(current.category).short}</span>
              </span>
              <ArrowUpRight aria-hidden className="mb-1 size-5 shrink-0 text-brass transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </Link>
          </div>

          {/* The index: equal rows, one per featured product */}
          <div
            ref={strip}
            role="group"
            aria-label="Choose a featured product"
            className="no-scrollbar relative order-3 -mx-5 flex snap-x gap-3 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:justify-center lg:gap-1 lg:overflow-visible lg:px-0"
          >
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Show ${s.product.name}`}
                  aria-current={active}
                  onClick={() => setIndex(i)}
                  className={`group relative flex w-28 shrink-0 snap-start flex-col gap-3 rounded-[4px] p-2 text-left transition-colors duration-300 lg:w-auto lg:flex-row lg:items-center lg:gap-4 lg:p-3 ${
                    active ? "bg-ink/[0.06]" : "hover:bg-ink/[0.04]"
                  }`}
                >
                  <span aria-hidden className={`absolute top-3 bottom-3 left-0 hidden w-0.5 bg-brass transition-opacity duration-300 lg:block ${active ? "opacity-100" : "opacity-0"}`} />
                  <span className="relative block aspect-square w-full shrink-0 overflow-hidden rounded-[2px] lg:size-16">
                    <Image src={s.product.image} alt="" fill sizes="96px" className={`object-cover transition-opacity duration-300 ${active ? "opacity-100" : "opacity-60 group-hover:opacity-90"}`} />
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-sm leading-snug transition-colors lg:font-display lg:text-[1.0625rem] ${active ? "text-ink" : "text-muted group-hover:text-ink"}`}>
                      {s.product.name}
                    </span>
                    <span className="mt-0.5 hidden text-xs text-muted lg:block">{getCategory(s.product.category).short}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

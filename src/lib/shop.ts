import type { PublicCategory, Settings } from "./types";

/** Shown when the API cannot be reached, so the masthead, footer and contact links never go blank. */
export const FALLBACK_SHOP: Settings = {
  shopName: "Azim & Co.",
  tagline: "Islamic Essentials",
  phone: "+91 70210 87387",
  whatsappNumber: "917021087387",
  address: "",
  openingHours: "",
  footerBlurb: "Islamic books, prayer caps, miswak, attar and bakhoor for everyday life.",
};

export type NavCategory = Pick<PublicCategory, "slug" | "name" | "shortName">;

export const categoryHref = (slug: string) => `/products?category=${encodeURIComponent(slug)}`;
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const whatsappHref = (number: string) => `https://wa.me/${number}`;

// The masthead has room for four links beside the wordmark, and fewer when their names are long.
const MASTHEAD_LINKS = 4;
const MASTHEAD_CHARS = 40;

/** The categories that fit the desktop masthead, in the owner's order. The menu and footer list all. */
export function mastheadCategories<T extends NavCategory>(categories: T[]): T[] {
  let chars = 0;
  const first = categories.slice(0, MASTHEAD_LINKS);
  const overflow = first.findIndex((c) => (chars += c.shortName.length) > MASTHEAD_CHARS);
  return overflow === -1 ? first : first.slice(0, overflow);
}

/** The shell's data: a failed or slow request must not hold up or break the page. */
export async function orFallback<T>(what: string, request: Promise<T>, fallback: T, waitMs = 2500): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer in ${waitMs} ms`)), waitMs);
  });
  try {
    return await Promise.race([request, deadline]);
  } catch (error) {
    console.error(`Using the fallback ${what}: ${error instanceof Error ? error.message : String(error)}`);
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

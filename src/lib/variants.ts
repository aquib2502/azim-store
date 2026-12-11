import type { Id, ProductImage, PublicVariant, StockInfo } from "./types";

/**
 * A shopper's answer for size or colour. `undefined`: not chosen yet. `null`: the variant that has none,
 * which is an answer of its own when other variants of the product do have one.
 */
export type Choice = string | null | undefined;

const MAX_QUANTITY = 99;

/** Sizes in the owner's order, each once. */
export const sizeValues = (variants: PublicVariant[]) => [...new Set(variants.map((v) => v.size))];

/** Colours in the owner's order, each once. */
export const colourValues = (variants: PublicVariant[]) => [
  ...new Map(variants.map((v) => [v.colour?.id ?? null, v.colour])).values(),
];

/** The variants that agree with what has been chosen so far. */
export const matching = (variants: PublicVariant[], size: Choice, colourId: Choice) =>
  variants.filter(
    (v) => (size === undefined || v.size === size) && (colourId === undefined || (v.colour?.id ?? null) === colourId),
  );

/** The variant of exactly this size and colour. `null` means "has none", not "any". */
export const selectVariant = (variants: PublicVariant[], size: string | null, colourId: Id | null) =>
  matching(variants, size, colourId)[0] ?? null;

export function maxQuantity({ state, remaining }: StockInfo): number {
  if (state === "sold_out") return 0;
  return state === "low" && remaining !== null ? remaining : MAX_QUANTITY;
}

export const clampQuantity = (quantity: number, max: number) => Math.max(1, Math.min(quantity, max));

/** The price to show for several variants, by the same rule as the API's product cards. */
export function priceSummary(variants: PublicVariant[]) {
  const priced = variants
    .flatMap((v) => {
      const paid = v.salePricePaise ?? v.pricePaise;
      return paid === null ? [] : [{ ...v, paid }];
    })
    .sort((a, b) => a.paid - b.paid);
  return {
    pricePaise: priced[0]?.pricePaise ?? null,
    salePricePaise: priced[0]?.salePricePaise ?? null,
    hasPriceRange: new Set(priced.map((v) => v.paid)).size > 1,
  };
}

/**
 * The pictures for a colour: its own, then those of no colour. `borrowed` means there are neither, so
 * the pictures shown are of other colours and the page has to say so.
 */
export function galleryImages(images: ProductImage[], colourId: Choice): { images: ProductImage[]; borrowed: boolean } {
  if (!colourId) return { images, borrowed: false };
  const own = images.filter((i) => i.colourId === colourId);
  const shared = images.filter((i) => i.colourId === null);
  const shown = [...own, ...shared];
  return shown.length ? { images: shown, borrowed: false } : { images, borrowed: images.length > 0 };
}

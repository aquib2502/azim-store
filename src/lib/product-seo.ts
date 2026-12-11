import type { PublicProduct, PublicVariant, StockState } from "./types";

const DESCRIPTION_LENGTH = 160;

/** The description as one short line, for search results and link previews. */
export function productDescription({ description }: PublicProduct): string | undefined {
  const line = description.replace(/\s+/g, " ").trim();
  if (line.length <= DESCRIPTION_LENGTH) return line || undefined;
  const cut = line.slice(0, DESCRIPTION_LENGTH);
  // Back to the last whole word, if there is one.
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : DESCRIPTION_LENGTH - 1)}…`;
}

const AVAILABILITY: Record<StockState, string | undefined> = {
  untracked: undefined, // the shop does not count it, so nothing is claimed
  sold_out: "https://schema.org/OutOfStock",
  low: "https://schema.org/LimitedAvailability",
  in_stock: "https://schema.org/InStock",
};

function offer(variant: PublicVariant, url: string) {
  const paid = variant.salePricePaise ?? variant.pricePaise;
  const availability = AVAILABILITY[variant.stock.state];
  if (paid === null && !availability) return [];
  const name = [variant.size, variant.colour?.name].filter(Boolean).join(", ");
  return [
    {
      "@type": "Offer",
      url,
      ...(name && { name }),
      ...(paid !== null && { price: (paid / 100).toFixed(2), priceCurrency: "INR" }),
      ...(availability && { availability }),
    },
  ];
}

export function productJsonLd(product: PublicProduct, site: string): Record<string, unknown> {
  const url = `${site}/products/${product.slug}`;
  const description = productDescription(product);
  const offers = product.variants.flatMap((variant) => offer(variant, url));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    url,
    category: product.category.shortName,
    ...(description && { description }),
    ...(product.images.length && { image: product.images.map((i) => `${site}${i.media.path}`) }),
    ...(offers.length && { offers: offers.length === 1 ? offers[0] : offers }),
  };
}

/** For the inside of a script element: with no "<" left, owner-typed text cannot close it. */
export const jsonLdText = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { apiGet } from "./api";
import { FALLBACK_SHOP, orFallback } from "./shop";
import type { PageLink, PublicCategory, Settings } from "./types";

/** Settings, categories and active pages for the layout; once per request. */
export const getShell = cache(async () => {
  // Outside orFallback: during a build this stops rendering here, and that must not be caught.
  await connection();
  const [shop, categories, pages] = await Promise.all([
    orFallback("shop details", apiGet<Settings>("/store/settings"), FALLBACK_SHOP),
    orFallback("categories", apiGet<PublicCategory[]>("/store/categories"), []),
    orFallback("pages", apiGet<PageLink[]>("/store/pages"), []),
  ]);
  return {
    shop,
    // An empty category is not worth a link yet.
    categories: categories
      .filter((c) => c.productCount > 0)
      .map(({ slug, name, shortName }) => ({ slug, name, shortName })),
    pages,
  };
});

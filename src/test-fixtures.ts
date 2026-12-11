import type { Media, ProductCard, PublicCategory } from "@/lib/types";

export const media = (n: number): Media => ({ id: `m${n}`, path: `/media/m${n}.webp`, alt: `Picture ${n}`, width: 800, height: 1000 });

export const product = (n: number, over: Partial<ProductCard> = {}): ProductCard => ({
  id: `p${n}`,
  title: `Product ${n}`,
  slug: `product-${n}`,
  category: { slug: "books", shortName: "Books" },
  image: { id: `i${n}`, media: media(n), colourId: null, display: "cover", order: 0 },
  pricePaise: 9000,
  salePricePaise: null,
  hasPriceRange: false,
  stock: { state: "untracked", remaining: null },
  ...over,
});

export const category = (n: number, over: Partial<PublicCategory> = {}): PublicCategory => ({
  id: `c${n}`,
  name: `Category ${n}`,
  shortName: `Cat ${n}`,
  slug: `category-${n}`,
  description: `About ${n}`,
  image: media(n),
  imageDisplay: "cover",
  order: n,
  active: true,
  sizeGuide: null,
  productCount: n,
  ...over,
});

import type { Colour, Media, ProductCard, ProductImage, PublicCategory, PublicProduct, PublicVariant } from "@/lib/types";

export const media = (n: number): Media => ({ id: `m${n}`, path: `/media/m${n}.webp`, alt: `Picture ${n}`, width: 800, height: 1000 });

export const colour = (id: string): Colour => ({ id, name: id[0].toUpperCase() + id.slice(1), hex: "#777777" });

export const image = (n: number, colourId: string | null = null): ProductImage => ({ id: `i${n}`, media: media(n), colourId, display: "photo", order: n });

export const variant = (id: string, over: Partial<PublicVariant> = {}): PublicVariant => ({
  id,
  size: null,
  colour: null,
  pricePaise: 9000,
  salePricePaise: null,
  stock: { state: "untracked", remaining: null },
  ...over,
});

export const publicProduct = (over: Partial<PublicProduct> = {}): PublicProduct => ({
  id: "p1",
  title: "Cotton Thobe",
  slug: "cotton-thobe",
  category: { slug: "thobes", shortName: "Thobes" },
  stock: { state: "untracked", remaining: null },
  description: "A plain cotton thobe.",
  images: [image(1)],
  variants: [variant("v1")],
  sizeGuide: null,
  ...over,
});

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

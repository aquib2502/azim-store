// The public half of the API contract (azim-backend docs/superpowers/plans/…-api-contract.md),
// checked against the backend's source. Money is integer paise.

export type Id = string;
export type ImageDisplay = "cover" | "photo";
export type Need = "books" | "care" | "prayer" | "clothing" | "gifts";
export type Audience = "myself" | "family" | "someone" | "child" | "household";
export type Purpose = "everyday" | "worship" | "learning" | "gifting" | "occasion";
export type StockState = "untracked" | "sold_out" | "low" | "in_stock";
/** `remaining` is only set when the state is "low". */
export type StockInfo = { state: StockState; remaining: number | null };
/** `path` is "/media/<uuid>.webp", usable as a next/image src. */
export type Media = { id: Id; path: string; alt: string; width: number; height: number };
export type Colour = { id: Id; name: string; hex: string };
export type SizeGuide = { columns: string[]; rows: string[][] } | null;

export type Category = {
  id: Id;
  name: string;
  shortName: string;
  slug: string;
  description: string;
  image: Media | null;
  imageDisplay: ImageDisplay;
  order: number;
  active: boolean;
  sizeGuide: SizeGuide;
};
export type PublicCategory = Category & { productCount: number };

export type ProductImage = { id: Id; media: Media; colourId: Id | null; display: ImageDisplay; order: number };
export type PublicVariant = {
  id: Id;
  size: string | null;
  colour: Colour | null;
  pricePaise: number | null;
  salePricePaise: number | null;
  stock: StockInfo;
};
export type ProductCard = {
  id: Id;
  title: string;
  slug: string;
  category: { slug: string; shortName: string };
  image: ProductImage | null;
  /** Of the cheapest active variant. */
  pricePaise: number | null;
  salePricePaise: number | null;
  hasPriceRange: boolean;
  stock: StockInfo;
};
export type PublicProduct = Pick<ProductCard, "id" | "title" | "slug" | "category" | "stock"> & {
  description: string;
  images: ProductImage[];
  variants: PublicVariant[];
  sizeGuide: SizeGuide;
};
export type PooledProduct = ProductCard & {
  needs: Need[];
  audiences: Audience[];
  purposes: Purpose[];
  featured: boolean;
};

export type Paged<T> = { items: T[]; page: number; pageSize: number; total: number };
export type ProductSort = "featured" | "az" | "za" | "price_asc" | "price_desc";
/** GET /store/products. The API answers 400 to values it does not know, so sanitise URL input first. */
export type ProductQuery = {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  size?: string;
  /** Colour id. */
  colour?: Id;
  /** Paise. */
  minPrice?: number;
  maxPrice?: number;
  availability?: "in_stock";
  sort?: ProductSort;
};

export type Link = { label: string; href: string };
export type Fit = "cover" | "contain";
export type FeatureIcon = "layout-grid" | "search" | "book-open-check" | "gift" | "package" | "message-circle";

/** A home section as GET /store/home returns it: ids already replaced by what they name. */
export type PublicSection = { id: Id; order: number; active: boolean } & (
  | {
      type: "hero";
      content: {
        headline: { text: string; style: "strong" | "italic" | "regular" }[];
        text: string;
        primary: Link;
        secondary: Link;
        rotateMs: number;
        /** May repeat a product: do not key by id alone. */
        products: (ProductCard & { fit: Fit; backdrop: string | null })[];
      };
    }
  | { type: "category_tiles"; content: { heading: string; text: string; categories: PublicCategory[] } }
  | { type: "product_row"; content: { heading: string; products: ProductCard[] } }
  | {
      type: "collection_banner";
      content: { sectionHeading: string; heading: string; text: string; button: Link; media: Media[] };
    }
  | { type: "promo_rows"; content: { rows: { title: string; text: string; media: Media; fit: Fit; link: Link }[] } }
  | { type: "recommend_teaser"; content: { heading: string; text: string } }
  | { type: "feature_points"; content: { heading: string; points: { icon: FeatureIcon; title: string; text: string }[] } }
);

export type PageSlug = "about" | "contact" | "faq" | "shipping" | "returns" | "privacy" | "terms";
export type PageLink = { slug: PageSlug; title: string };
/** `body` is Markdown. */
export type Page = PageLink & { body: string; active: boolean };

export type Settings = {
  shopName: string;
  tagline: string;
  phone: string;
  /** Digits only, with country code. */
  whatsappNumber: string;
  address: string;
  openingHours: string;
  footerBlurb: string;
};

export type CartLine = {
  variantId: Id;
  quantity: number;
  productTitle: string;
  slug: string;
  image: ProductImage | null;
  size: string | null;
  colourName: string | null;
  unitPricePaise: number | null;
  stock: StockInfo;
  available: boolean;
};
export type Cart = { lines: CartLine[] };

export type Sitemap = { products: string[]; categories: string[]; pages: string[] };

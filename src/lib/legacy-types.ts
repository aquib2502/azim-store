export type CategoryId = "books" | "miswak" | "caps" | "fragrance";

export type Need = "books" | "care" | "prayer" | "clothing" | "gifts";
export type Audience = "myself" | "family" | "someone" | "child" | "household";
export type Purpose = "everyday" | "worship" | "learning" | "gifting" | "occasion";

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  description: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  image: string;
  width: number;
  height: number;
  /** "cover" shows the whole object on a tile; "photo" fills the tile. */
  display: "cover" | "photo";
  description: string;
  /** Rupees. Only set where the shop's own material states a price. */
  price?: number;
  featured?: boolean;
  tags: string[];
  needs: Need[];
  audiences: Audience[];
  purposes: Purpose[];
}

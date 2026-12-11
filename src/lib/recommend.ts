import { products } from "@/data/products";
import type { Audience, Need, Product, Purpose } from "./legacy-types";

/**
 * Demo recommendation logic: local scoring over product metadata, no AI model.
 * The UI only depends on `recommend()`. To connect a real service later,
 * replace its body with an API call that returns the same shape.
 */
export type NeedAnswer = Need | "all";

export interface Answers {
  need: NeedAnswer;
  audience: Audience;
  purpose: Purpose;
}

export interface Recommendation {
  product: Product;
  reason: string;
}

interface Option<T> {
  value: T;
  label: string;
}

export const needOptions: Option<NeedAnswer>[] = [
  { value: "books", label: "Islamic Books" },
  { value: "care", label: "Miswak & Personal Care" },
  { value: "prayer", label: "Prayer Essentials" },
  { value: "clothing", label: "Islamic Clothing" },
  { value: "gifts", label: "Gifts" },
  { value: "all", label: "Something Else / Explore Everything" },
];

export const audienceOptions: Option<Audience>[] = [
  { value: "myself", label: "Myself" },
  { value: "family", label: "A Family Member" },
  { value: "someone", label: "Someone Else" },
  { value: "child", label: "A Child" },
  { value: "household", label: "For the Whole Family" },
];

export const purposeOptions: Option<Purpose>[] = [
  { value: "everyday", label: "Everyday Use" },
  { value: "worship", label: "Worship & Prayer" },
  { value: "learning", label: "Learning & Knowledge" },
  { value: "gifting", label: "Gifting" },
  { value: "occasion", label: "A Special Occasion" },
];

const purposeReason: Record<Purpose, string> = {
  everyday: "Suited to everyday use",
  worship: "Supports worship and prayer",
  learning: "Good for learning",
  gifting: "Works well as a gift",
  occasion: "Fits a special occasion",
};

const audienceReason: Record<Audience, string> = {
  myself: "a good pick for yourself",
  family: "suits a family member",
  someone: "easy to give to someone",
  child: "approachable for a child",
  household: "useful for the whole family",
};

export async function recommend(a: Answers, limit = 4): Promise<Recommendation[]> {
  const pool = a.need === "all" ? products : products.filter((p) => p.needs.includes(a.need as Need));
  // Never show a child items that are not tagged for children, if any are.
  const forChild = pool.filter((p) => p.audiences.includes("child"));
  const eligible = a.audience === "child" && forChild.length ? forChild : pool;

  const score = (p: Product) =>
    (p.purposes.includes(a.purpose) ? 4 : 0) +
    (p.audiences.includes(a.audience) ? 2 : 0) +
    (p.featured ? 1 : 0);

  const ranked = [...eligible].sort((x, y) => score(y) - score(x));

  // When exploring everything, avoid four of the same category.
  const picked: Product[] = [];
  for (const p of ranked) {
    const same = picked.filter((q) => q.category === p.category).length;
    if (a.need === "all" || a.need === "gifts" || a.need === "prayer") {
      if (same >= 2) continue;
    }
    picked.push(p);
    if (picked.length === limit) break;
  }

  return picked.map((product) => {
    const parts = [
      product.purposes.includes(a.purpose) ? purposeReason[a.purpose] : null,
      product.audiences.includes(a.audience) ? audienceReason[a.audience] : null,
    ].filter(Boolean);
    const text = parts.join(", ");
    return {
      product,
      reason: text ? text[0].toUpperCase() + text.slice(1) + "." : "A close match in this category.",
    };
  });
}

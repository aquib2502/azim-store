import { describe, expect, it } from "vitest";
import { product } from "@/test-fixtures";
import { recommend, type Answers } from "./recommend";
import type { PooledProduct } from "./types";

const pooled = (n: number, over: Partial<PooledProduct> = {}): PooledProduct => ({
  ...product(n),
  needs: ["books"],
  audiences: ["myself"],
  purposes: ["everyday"],
  featured: false,
  ...over,
});
const answers = (over: Partial<Answers> = {}): Answers => ({ need: "books", audience: "myself", purpose: "everyday", ...over });
const ids = (list: ReturnType<typeof recommend>) => list.map((r) => r.product.id);
const inCategory = (slug: string) => ({ category: { slug, shortName: slug } });

describe("recommend", () => {
  it("keeps to the need asked for", () => {
    expect(ids(recommend(answers(), [pooled(1, { needs: ["care"] }), pooled(2)]))).toEqual(["p2"]);
  });

  it("ranks purpose over audience over featured, keeping the pool's order for ties", () => {
    const pool = [
      pooled(1, { purposes: [], audiences: [], featured: true }),
      pooled(2, { purposes: [], audiences: ["myself"] }),
      pooled(3, { purposes: ["everyday"], audiences: [] }),
      pooled(4, { purposes: [], audiences: [] }),
      pooled(5, { purposes: [], audiences: [] }),
    ];
    expect(ids(recommend(answers(), pool, 5))).toEqual(["p3", "p2", "p1", "p4", "p5"]);
    expect(recommend(answers(), pool)).toHaveLength(4);
  });

  it("gives a child only items tagged for children when any are", () => {
    const pool = [pooled(1, { featured: true }), pooled(2, { audiences: ["child"] }), pooled(3)];
    expect(ids(recommend(answers({ audience: "child" }), pool))).toEqual(["p2"]);
  });

  it("gives a child the rest when nothing is tagged for children", () => {
    expect(ids(recommend(answers({ audience: "child" }), [pooled(1), pooled(2)]))).toEqual(["p1", "p2"]);
  });

  it.each(["all", "gifts", "prayer"] as const)("shows at most two of a category for %s", (need) => {
    const books = [1, 2, 3, 4].map((n) => pooled(n, { needs: ["gifts", "prayer"] }));
    const pool = [...books, pooled(5, { needs: ["gifts", "prayer"], ...inCategory("caps") })];
    expect(ids(recommend(answers({ need }), pool))).toEqual(["p1", "p2", "p5"]);
  });

  it("allows four of one category when the need names it", () => {
    expect(recommend(answers(), [1, 2, 3, 4].map((n) => pooled(n)))).toHaveLength(4);
  });

  it("never recommends what is sold out", () => {
    const gone = { stock: { state: "sold_out", remaining: null } } as const;
    const few = { stock: { state: "low", remaining: 1 } } as const;
    const pool = [pooled(1, { ...gone, featured: true }), pooled(2, few), pooled(3)];
    expect(ids(recommend(answers(), pool))).toEqual(["p2", "p3"]);
  });

  it("does not let a sold-out children's item hide the others", () => {
    const pool = [pooled(1, { audiences: ["child"], stock: { state: "sold_out", remaining: null } }), pooled(2)];
    expect(ids(recommend(answers({ audience: "child" }), pool))).toEqual(["p2"]);
  });

  it("says why", () => {
    const [match, other] = recommend(answers(), [pooled(1), pooled(2, { purposes: [], audiences: [] })]);
    expect(match.reason).toBe("Suited to everyday use, a good pick for yourself.");
    expect(other.reason).toBe("A close match in this category.");
  });
});

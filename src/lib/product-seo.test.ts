import { describe, expect, it } from "vitest";
import { colour, publicProduct, variant } from "@/test-fixtures";
import { jsonLdText, productDescription, productJsonLd } from "./product-seo";

const site = "https://shop.test";

describe("productJsonLd", () => {
  it("offers each variant with its price and availability", () => {
    const product = publicProduct({
      variants: [
        variant("a", { size: "M", colour: colour("white"), pricePaise: 100000, salePricePaise: 80050, stock: { state: "low", remaining: 2 } }),
        variant("b", { size: "L", colour: colour("white"), stock: { state: "sold_out", remaining: null } }),
      ],
    });
    const data = productJsonLd(product, site);
    expect(data).toMatchObject({
      "@type": "Product",
      name: "Cotton Thobe",
      url: "https://shop.test/products/cotton-thobe",
      image: ["https://shop.test/media/m1.webp"],
    });
    expect(data.offers).toEqual([
      expect.objectContaining({ name: "M, White", price: "800.50", priceCurrency: "INR", availability: "https://schema.org/LimitedAvailability" }),
      expect.objectContaining({ name: "L, White", price: "90.00", availability: "https://schema.org/OutOfStock" }),
    ]);
  });

  it("leaves out a price or availability it does not know", () => {
    const priced = productJsonLd(publicProduct(), site).offers as Record<string, unknown>;
    expect(priced).not.toHaveProperty("availability");

    const stocked = publicProduct({ variants: [variant("a", { pricePaise: null, stock: { state: "in_stock", remaining: null } })] });
    const offer = productJsonLd(stocked, site).offers as Record<string, unknown>;
    expect(offer.availability).toBe("https://schema.org/InStock");
    expect(offer).not.toHaveProperty("price");
    expect(offer).not.toHaveProperty("priceCurrency");
  });

  it("has no offer when neither is known", () => {
    expect(productJsonLd(publicProduct({ variants: [variant("a", { pricePaise: null })] }), site)).not.toHaveProperty("offers");
  });

  it("cannot break out of its script element", () => {
    const title = "A </script><script>alert(1)</script> & <!-- thobe";
    const text = jsonLdText(productJsonLd(publicProduct({ title }), site));
    expect(text).not.toContain("<");
    expect(JSON.parse(text).name).toBe(title);
  });
});

describe("productDescription", () => {
  it("is one short line of the description", () => {
    expect(productDescription(publicProduct({ description: "First line.\n\n  Second   line." }))).toBe("First line. Second line.");
    const long = productDescription(publicProduct({ description: "word ".repeat(80) }))!;
    expect(long.length).toBeLessThanOrEqual(160);
    expect(long.endsWith("word…")).toBe(true);
  });

  it("is absent for an empty description", () => {
    expect(productDescription(publicProduct({ description: "  " }))).toBeUndefined();
  });
});

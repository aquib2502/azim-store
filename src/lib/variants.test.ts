import { describe, expect, it } from "vitest";
import { colour, image, variant } from "@/test-fixtures";
import {
  clampQuantity,
  colourValues,
  galleryImages,
  matching,
  maxQuantity,
  priceSummary,
  selectVariant,
  sizeValues,
} from "./variants";

const white = colour("white");
const black = colour("black");
const variants = [
  variant("m-w", { size: "M", colour: white }),
  variant("s-w", { size: "S", colour: white }),
  variant("m-b", { size: "M", colour: black }),
];

describe("selectVariant", () => {
  it("finds the variant of a size and colour", () => {
    expect(selectVariant(variants, "M", "black")?.id).toBe("m-b");
  });

  it("is nothing for a combination that does not exist", () => {
    expect(selectVariant(variants, "S", "black")).toBeNull();
  });

  it("is nothing while a choice is still open", () => {
    expect(selectVariant(variants, null, "white")).toBeNull();
    expect(selectVariant(variants, "M", null)).toBeNull();
  });

  it("finds a plain variant", () => {
    expect(selectVariant([variant("only")], null, null)?.id).toBe("only");
  });
});

describe("maxQuantity", () => {
  it("is what remains when low, nothing when sold out, otherwise 99", () => {
    expect(maxQuantity({ state: "low", remaining: 3 })).toBe(3);
    expect(maxQuantity({ state: "sold_out", remaining: null })).toBe(0);
    expect(maxQuantity({ state: "in_stock", remaining: null })).toBe(99);
    expect(maxQuantity({ state: "untracked", remaining: null })).toBe(99);
  });

  it("clamps a quantity between one and the maximum", () => {
    expect(clampQuantity(5, 3)).toBe(3);
    expect(clampQuantity(2, 99)).toBe(2);
    expect(clampQuantity(5, 0)).toBe(1);
  });
});

describe("options", () => {
  it("keeps the owner's order and lists each value once", () => {
    expect(sizeValues(variants)).toEqual(["M", "S"]);
    expect(colourValues(variants).map((c) => c?.name)).toEqual(["White", "Black"]);
  });

  it("lists a missing size or colour as a value of its own", () => {
    expect(sizeValues([variant("a"), variant("b", { size: "XL" })])).toEqual([null, "XL"]);
    expect(colourValues([variant("a")])).toEqual([null]);
  });

  it("narrows to what is chosen and ignores what is not", () => {
    expect(matching(variants, "M", undefined).map((v) => v.id)).toEqual(["m-w", "m-b"]);
    expect(matching(variants, undefined, "black").map((v) => v.id)).toEqual(["m-b"]);
    expect(matching(variants, "S", "black")).toEqual([]);
  });
});

describe("priceSummary", () => {
  it("takes the cheapest by what is paid, and says when prices differ", () => {
    const priced = [
      variant("a", { pricePaise: 20000, salePricePaise: null }),
      variant("b", { pricePaise: 30000, salePricePaise: 15000 }),
      variant("c", { pricePaise: null }),
    ];
    expect(priceSummary(priced)).toEqual({ pricePaise: 30000, salePricePaise: 15000, hasPriceRange: true });
    expect(priceSummary([priced[0]])).toEqual({ pricePaise: 20000, salePricePaise: null, hasPriceRange: false });
  });

  it("has no price when none is known", () => {
    expect(priceSummary([variant("c", { pricePaise: null })])).toEqual({
      pricePaise: null,
      salePricePaise: null,
      hasPriceRange: false,
    });
  });
});

describe("galleryImages", () => {
  const images = [image(1), image(2, "white"), image(3, "black"), image(4, "black")];
  const ids = (result: ReturnType<typeof galleryImages>) => result.images.map((i) => i.id);

  it("shows everything until a colour is chosen", () => {
    expect(ids(galleryImages(images, undefined))).toEqual(["i1", "i2", "i3", "i4"]);
  });

  it("puts the colour's pictures first, then those of no colour", () => {
    expect(ids(galleryImages(images, "black"))).toEqual(["i3", "i4", "i1"]);
  });

  it("falls back to the pictures of no colour", () => {
    expect(galleryImages(images, "red")).toEqual({ images: [images[0]], borrowed: false });
  });

  it("says when only other colours have pictures", () => {
    const others = [image(2, "white")];
    expect(galleryImages(others, "black")).toEqual({ images: others, borrowed: true });
  });
});

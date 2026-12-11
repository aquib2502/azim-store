import { describe, expect, it } from "vitest";
import { buildEnquiryMessage, buildWhatsAppMessage, buildWhatsAppUrl, productUrl, type MessageLine } from "./whatsapp";

const line = (over: Partial<MessageLine> = {}): MessageLine => ({
  title: "Namaaz-e-Mukammal",
  size: null,
  colour: null,
  unitPricePaise: 9000,
  quantity: 2,
  url: "https://x/products/n",
  ...over,
});
const GREETING = "Assalamu alaikum, I would like to buy:";
const decoded = (url: string) => decodeURIComponent(url.split("text=")[1]);

describe("buildWhatsAppMessage", () => {
  it("writes one item exactly", () => {
    expect(buildWhatsAppMessage([line()])).toBe(
      `${GREETING}\nNamaaz-e-Mukammal\nPrice: ₹90\nQuantity: 2\nTotal: ₹180\nhttps://x/products/n`,
    );
  });

  it("adds size and colour after the title", () => {
    expect(buildWhatsAppMessage([line({ size: "M", colour: "White" })])).toBe(
      `${GREETING}\nNamaaz-e-Mukammal\nSize: M\nColour: White\nPrice: ₹90\nQuantity: 2\nTotal: ₹180\nhttps://x/products/n`,
    );
  });

  it("says on request for an unpriced item and gives no total", () => {
    expect(buildWhatsAppMessage([line({ unitPricePaise: null })])).toBe(
      `${GREETING}\nNamaaz-e-Mukammal\nPrice: on request\nQuantity: 2\nhttps://x/products/n`,
    );
  });

  it("numbers several items and totals them", () => {
    expect(
      buildWhatsAppMessage([line(), line({ title: "Cap", colour: "Black", unitPricePaise: 15050, quantity: 1, url: "https://x/products/cap" })]),
    ).toBe(
      `${GREETING}\n1. Namaaz-e-Mukammal\nPrice: ₹90\nQuantity: 2\nhttps://x/products/n\n\n` +
        `2. Cap\nColour: Black\nPrice: ₹150.50\nQuantity: 1\nhttps://x/products/cap\n\nTotal: ₹330.50`,
    );
  });

  it("totals only the priced items when some are on request", () => {
    const message = buildWhatsAppMessage([line(), line({ title: "Attar", unitPricePaise: null })]);
    expect(message).toContain("2. Attar\nPrice: on request\n");
    expect(message.split("\n").at(-1)).toBe("Total of priced items: ₹180 (others on request)");
  });

  it("gives no total when nothing has a price", () => {
    const message = buildWhatsAppMessage([line({ unitPricePaise: null }), line({ unitPricePaise: null })]);
    expect(message).not.toContain("Total");
  });

  it("keeps awkward titles on one line and intact", () => {
    const title = `Q&A #1? "Duas" 'n' 100% + more = نماز`;
    const message = buildWhatsAppMessage([line({ title: `${title}\n  ` })]);
    expect(message.split("\n")[1]).toBe(title);
    expect(decoded(buildWhatsAppUrl("917021087387", message))).toBe(message);
  });

  it("drops the links, never an item, when the link would be too long", () => {
    const many = Array.from({ length: 50 }, (_, i) => line({ title: `کتاب ${i + 1}`, url: `https://x/products/book-${i}` }));
    const message = buildWhatsAppMessage(many);
    expect(message).not.toContain("https://");
    expect(message).toContain("1. کتاب 1\n");
    expect(message).toContain("50. کتاب 50\nPrice: ₹90\nQuantity: 2\n\nTotal: ₹9,000");
    // A cart that fits keeps them.
    expect(buildWhatsAppMessage(many.slice(0, 10))).toContain("https://x/products/book-9");
  });
});

describe("buildEnquiryMessage", () => {
  it("asks about a sold-out item", () => {
    expect(buildEnquiryMessage({ title: "Thobe", size: "M", colour: "White", url: "https://x/products/t" })).toBe(
      "Assalamu alaikum, I would like to ask about:\nThobe\nSize: M\nColour: White\nIt is shown as sold out. Will it be available again?\nhttps://x/products/t",
    );
  });
});

describe("links", () => {
  it("encodes the whole message into a wa.me link", () => {
    const url = buildWhatsAppUrl("917021087387", "A & B #1?");
    expect(url).toBe("https://wa.me/917021087387?text=A%20%26%20B%20%231%3F");
    expect(decoded(url)).toBe("A & B #1?");
  });

  it("is the site address and the product's path", () => {
    expect(productUrl("https://shop.example", "cotton-thobe")).toBe("https://shop.example/products/cotton-thobe");
  });
});

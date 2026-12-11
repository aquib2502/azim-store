import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import { getShell } from "@/lib/shell";
import { FALLBACK_SHOP } from "@/lib/shop";
import ContentPage, { generateMetadata } from "./page";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));
vi.mock("@/lib/shell", () => ({ getShell: vi.fn() }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));

const shop = { ...FALLBACK_SHOP, phone: "+91 90000 00000", whatsappNumber: "919000000000", address: "12 Market Road", openingHours: "10am to 8pm" };
const params = (page: string) => ({ params: Promise.resolve({ page }) }) as PageProps<"/[page]">;
const answer = (body: string, slug = "about", title = "About us") => vi.mocked(apiGet).mockResolvedValue({ slug, title, body, active: true });
const shell = (over = {}) => vi.mocked(getShell).mockResolvedValue({ shop: { ...shop, ...over }, categories: [], pages: [] });

beforeEach(() => {
  vi.clearAllMocks();
  shell();
});
afterEach(cleanup);

describe("content page", () => {
  it("draws the owner's Markdown under the title, read uncached", async () => {
    answer("# First\n\nSome **words**.\n\n- one\n\n[Returns](/returns) [Site](https://example.com)");
    render(await ContentPage(params("about")));
    expect(apiGet).toHaveBeenCalledWith("/store/pages/about", { revalidate: false });
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["About us"]);
    expect(screen.getByRole("heading", { level: 2, name: "First" })).toBeTruthy();
    expect(screen.getByRole("listitem").textContent).toBe("one");
    expect(screen.getByRole("link", { name: "Returns" }).getAttribute("target")).toBeNull();
    expect(screen.getByRole("link", { name: "Site" }).getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("never runs HTML or script addresses typed into the text", async () => {
    answer('<img src=x onerror="a()"> <script>b()</script>\n\n[click](javascript:c())');
    const { container } = render(await ContentPage(params("about")));
    expect(container.querySelector("img, script")).toBeNull();
    expect(screen.getByText("click").closest("a")).toBeNull();
  });

  it("keeps the words of a stripped address as plain text, not an empty link", async () => {
    answer("Call [us](tel:+910000000000), [or](javascript:c()) [**write**](data:text/html,x) [now]().");
    const { container } = render(await ContentPage(params("about")));
    expect(container.querySelector(".prose-page a")).toBeNull();
    expect(container.querySelector(".prose-page p")?.textContent).toBe("Call us, or write now.");
    expect(screen.getByText("write").tagName).toBe("STRONG");
  });

  it("lets the keyboard reach a code block, which scrolls sideways on a phone", async () => {
    answer("```\na very long line\n```");
    const { container } = render(await ContentPage(params("about")));
    expect(container.querySelector("pre")?.getAttribute("tabindex")).toBe("0");
  });

  it("shows the shop's details on the contact page", async () => {
    answer("Write to us.", "contact", "Contact");
    render(await ContentPage(params("contact")));
    expect(screen.getByRole("link", { name: "+91 90000 00000" }).getAttribute("href")).toBe("tel:+919000000000");
    expect(screen.getByRole("link", { name: "Message on WhatsApp" }).getAttribute("href")).toBe("https://wa.me/919000000000");
    expect(screen.getByText("12 Market Road")).toBeTruthy();
    expect(screen.getByText("10am to 8pm")).toBeTruthy();
  });

  it("leaves out details the shop has not given", async () => {
    shell({ phone: "", address: "", openingHours: "" });
    answer("", "contact", "Contact");
    render(await ContentPage(params("contact")));
    expect(screen.queryByText("Phone")).toBeNull();
    expect(screen.queryByText("Address")).toBeNull();
    expect(screen.queryByText("Opening hours")).toBeNull();
  });

  it.each(["nope", "About", "api", "media", "favicon.png"])("is not found for %s without asking the API", async (slug) => {
    await expect(ContentPage(params(slug))).rejects.toThrow("not found");
    await expect(generateMetadata(params(slug))).rejects.toThrow("not found");
    expect(apiGet).not.toHaveBeenCalled();
  });

  it("is not found when the page is inactive", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("not found"));
    await expect(ContentPage(params("terms"))).rejects.toThrow("not found");
  });

  it("is titled and addressed for search and sharing", async () => {
    answer("x");
    expect(await generateMetadata(params("about"))).toMatchObject({
      title: "About us",
      alternates: { canonical: "http://localhost:3000/about" },
      openGraph: { title: "About us", url: "http://localhost:3000/about", siteName: FALLBACK_SHOP.shopName },
    });
  });
});

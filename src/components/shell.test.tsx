import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ErrorPage from "@/app/error";
import Loading from "@/components/PageSkeleton";
import { FALLBACK_SHOP } from "@/lib/shop";
import { Providers } from "@/store/Providers";
import ChatWidget from "./ChatWidget";
import Footer from "./Footer";
import Navbar from "./Navbar";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

beforeEach(() => vi.stubGlobal("fetch", async () => Response.json({ lines: [] })));
afterEach(cleanup);

const shop = {
  ...FALLBACK_SHOP,
  shopName: "Noor & Sons",
  tagline: "Books and more",
  phone: "+91 90000 00000",
  whatsappNumber: "919000000000",
  address: "12 Market Road",
  openingHours: "10am to 8pm",
  footerBlurb: "A blurb from the admin.",
};
const categories = [{ slug: "thobes", name: "Thobes and Kurtas", shortName: "Thobes" }];
const hrefs = (root: HTMLElement) => within(root).getAllByRole("link").map((a) => a.getAttribute("href"));

const renderNavbar = (links: typeof categories) =>
  render(
    <Providers shop={shop} siteUrl="https://shop.example">
      <Navbar shop={shop} categories={links} />
    </Providers>,
  );

describe("Navbar", () => {
  it("takes the name, tagline and categories from the shop", () => {
    renderNavbar(categories);
    expect(screen.getByRole("link", { name: "Noor & Sons, home" }).textContent).toContain("Books and more");
    expect(hrefs(screen.getByRole("navigation", { name: "Main" }))).toEqual(["/products", "/products?category=thobes"]);
  });

  it("keeps every category in the phone menu", () => {
    const many = ["a", "b", "c", "d", "e"].map((slug) => ({ slug, name: slug, shortName: slug }));
    renderNavbar(many);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(hrefs(screen.getByRole("navigation", { name: "Mobile" }))).toContain("/products?category=e");
    expect(hrefs(screen.getByRole("navigation", { name: "Main" }))).not.toContain("/products?category=e");
  });
});

describe("Footer", () => {
  it("shows the settings, categories and active pages", () => {
    render(<Footer shop={shop} categories={categories} pages={[{ slug: "shipping", title: "Shipping" }]} />);
    expect(screen.getByText("A blurb from the admin.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Thobes and Kurtas" }).getAttribute("href")).toBe("/products?category=thobes");
    expect(screen.getByRole("link", { name: "Shipping" }).getAttribute("href")).toBe("/shipping");
    expect(screen.getByRole("link", { name: "+91 90000 00000" }).getAttribute("href")).toBe("tel:+919000000000");
    expect(screen.getByRole("link", { name: "Message on WhatsApp" }).getAttribute("href")).toBe("https://wa.me/919000000000");
    expect(screen.getByText("12 Market Road")).toBeTruthy();
    expect(screen.getByText("10am to 8pm")).toBeTruthy();
    expect(screen.queryByText("Address and opening hours to be added.")).toBeNull();
  });

  it("has no empty headings or phone link when there is nothing to show", () => {
    render(<Footer shop={{ ...FALLBACK_SHOP, phone: "" }} categories={[]} pages={[]} />);
    expect(screen.queryByRole("heading", { name: "Categories" })).toBeNull();
    expect(screen.queryAllByRole("link").map((a) => a.getAttribute("href"))).not.toContain("tel:");
    expect(screen.getByText("Address and opening hours to be added.")).toBeTruthy();
  });
});

describe("ChatWidget", () => {
  it("links to the shop's WhatsApp and phone", () => {
    render(<ChatWidget shop={shop} />);
    fireEvent.click(screen.getByRole("button", { name: "Chat with us" }));
    expect(screen.getByRole("link", { name: /Chat on WhatsApp/ }).getAttribute("href")).toBe("https://wa.me/919000000000");
    expect(screen.getByRole("link", { name: /Call the shop/ }).getAttribute("href")).toBe("tel:+919000000000");
  });
});

describe("error and loading states", () => {
  it("offers a retry and the shop's WhatsApp", () => {
    const retry = vi.fn();
    render(
      <Providers shop={shop} siteUrl="https://shop.example">
        <ErrorPage error={new Error("x")} retry={retry} />
      </Providers>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Message on WhatsApp" }).getAttribute("href")).toBe("https://wa.me/919000000000");
  });

  it("announces that the page is loading", () => {
    render(<Loading />);
    expect(screen.getByRole("status").textContent).toContain("Loading");
  });
});

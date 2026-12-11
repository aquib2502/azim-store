import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_SHOP } from "@/lib/shop";
import { Providers } from "@/store/Providers";
import { product } from "@/test-fixtures";
import RecommendationWizard from "./RecommendationWizard";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("need=books") }));
afterEach(cleanup);

const pool = [{ ...product(1), needs: ["books"], audiences: ["myself"], purposes: ["everyday"], featured: false }];
const pick = (name: RegExp) => act(async () => {
  fireEvent.click(screen.getByRole("button", { name }));
  await new Promise((resolve) => setTimeout(resolve, 300));
});

async function answerAll() {
  render(
    <Providers shop={FALLBACK_SHOP} siteUrl="https://shop.example">
      <RecommendationWizard />
    </Providers>,
  );
  await pick(/Myself/);
  await pick(/Everyday Use/);
}

describe("recommendation quiz", () => {
  it("matches against the shop's pool from the API", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (request: Request) => {
      asked.push(new URL(request.url).pathname);
      return Response.json(pool);
    });
    await answerAll();
    expect((await screen.findByRole("link", { name: "Product 1" })).getAttribute("href")).toBe("/products/product-1");
    expect(asked).toEqual(["/api/v1/store/recommendation-pool"]);
  });

  it("says when the pool cannot be read, and tries again on the next pick", async () => {
    let fail = true;
    vi.stubGlobal("fetch", async () => (fail ? Response.json({}, { status: 500 }) : Response.json(pool)));
    await answerAll();
    expect((await screen.findByRole("alert")).textContent).toContain("Could not load");
    fail = false;
    await pick(/Everyday Use/);
    expect(await screen.findByRole("link", { name: "Product 1" })).toBeTruthy();
  });

  it("drops matches that arrive after the shopper has gone back", async () => {
    let answer = () => {};
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => (answer = () => resolve(Response.json(pool)))));
    await answerAll();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await act(async () => {
      answer();
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(screen.getByRole("heading", { name: "Who are you shopping for?" })).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /Myself/ }).disabled).toBe(false);
  });
});

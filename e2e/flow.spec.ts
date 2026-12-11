/**
 * The whole shop, end to end: what the owner does in the admin and what a customer then sees.
 * Runs against a throwaway copy of the production stack, through its proxy. It writes ledger entries
 * that can never be erased and recreates containers, so it refuses anything but localhost and a
 * Compose project named azim_e2e*. How to run it: README.md.
 */
import { execFileSync } from "node:child_process";
import { chromium, type Browser, type Locator, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} (see README.md)`);
  return value;
}

function localOrigin(name: string): string {
  const url = new URL(required(name));
  if (url.hostname !== "localhost" && !url.hostname.endsWith(".localhost")) {
    throw new Error(`${name} must be on localhost: this test writes to the shop it is pointed at`);
  }
  return url.origin;
}

const STORE = localOrigin("E2E_STORE_URL");
const ADMIN = localOrigin("E2E_ADMIN_URL");
const EMAIL = required("E2E_ADMIN_EMAIL");
const PASSWORD = required("E2E_ADMIN_PASSWORD");
const PROJECT = required("E2E_COMPOSE_PROJECT");
if (!PROJECT.startsWith("azim_e2e")) throw new Error("E2E_COMPOSE_PROJECT must start with azim_e2e");
const ENV_FILE = required("E2E_ENV_FILE");
const COMPOSE_FILE = process.env.E2E_COMPOSE_FILE || "../azim-backend/docker-compose.prod.yml";

const compose = (...args: string[]) =>
  execFileSync("docker", ["compose", "-p", PROJECT, "-f", COMPOSE_FILE, "--env-file", ENV_FILE, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

// New each run, so a second run does not meet the first one's things.
const run = Date.now().toString(36);
const TITLE = `E2E Thobe ${run}`;
const ROW = `E2E row ${run}`;
const WHITE = "E2E White";
const BLACK = "E2E Black";
const VARIANT = `M / ${WHITE}`;
/** The shop's seeded WhatsApp number. */
const WHATSAPP = "917021087387";
/** The home page and listings may be up to 60 seconds old. */
const CACHED = { timeout: 90_000, interval: 3_000 };

let browser: Browser;
let admin: Page;
let shop: Page;
const serverErrors: string[] = [];

async function newPage(width = 1440): Promise<Page> {
  // The throwaway stack's certificate is signed by its own proxy.
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width, height: 900 } });
  context.setDefaultTimeout(20_000);
  context.on("response", (response) => {
    if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
  });
  return context.newPage();
}

const button = (scope: Page | Locator, name: string) => scope.getByRole("button", { name, exact: true });
const dialog = () => admin.getByRole("dialog");
const toast = (text: string | RegExp) => admin.getByText(text).first().waitFor();

async function logIn() {
  await admin.goto(`${ADMIN}/login`);
  await admin.getByLabel("Email").fill(EMAIL);
  // Playwright's own error would print the value it was typing.
  await admin
    .getByRole("textbox", { name: "Password" })
    .or(admin.locator('input[autocomplete="current-password"]'))
    .first()
    .fill(PASSWORD)
    .catch(() => {
      throw new Error("Could not type the password");
    });
  await button(admin, "Log in").click();
  await admin.waitForURL((url) => url.pathname !== "/login");
}

/** Adds the colour, unless an earlier run already did. */
async function addColour(name: string, hex: string) {
  await button(admin, "New colour").click();
  await dialog().getByLabel("Name").fill(name);
  await dialog().getByRole("textbox", { name: "Colour code" }).fill(hex);
  await button(dialog(), "Add colour").click();
  const taken = dialog().getByText("There is already a colour with this name.");
  await expect.poll(async () => (await taken.isVisible()) || !(await dialog().isVisible())).toBe(true);
  if (await taken.isVisible()) await button(dialog(), "Cancel").click();
  await dialog().waitFor({ state: "hidden" });
}

async function removeStock(quantity: number, left: number) {
  await admin.goto(`${ADMIN}/inventory?q=${encodeURIComponent(TITLE)}`);
  await button(admin, `Remove stock from ${TITLE}, ${VARIANT}`).click();
  await dialog().getByLabel("How many to remove").fill(String(quantity));
  await button(dialog(), `Remove ${quantity}`).click();
  await toast(`Removed ${quantity} from ${TITLE}, ${VARIANT}. Stock is now ${left}`);
}

/** The thobe's card in this run's home row. */
const card = () =>
  shop
    .locator("section")
    .filter({ has: shop.getByRole("heading", { name: ROW }) })
    .locator("article")
    .filter({ hasText: TITLE });

async function homeCardText(): Promise<string> {
  await shop.goto(STORE);
  return (await card().count()) ? card().innerText() : "";
}

let productUrl = "";

/** The product page, read afresh, with the stocked size and colour chosen. */
async function openProduct() {
  await shop.goto(productUrl);
  for (const [group, label] of [["Colour", WHITE], ["Size", "M"]]) {
    await shop.getByRole("group", { name: new RegExp(`^${group}`) }).getByRole("button", { name: new RegExp(`^${label}`) }).click();
  }
}

const stockLine = () => shop.locator("h1 ~ p[aria-live]").innerText();

/** A picture's bytes as the store serves them, as a SHA-256. */
const hashOf = (path: string) =>
  shop.evaluate(async (path) => {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) return `HTTP ${response.status}`;
    const digest = await crypto.subtle.digest("SHA-256", await response.arrayBuffer());
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }, path);

/** The product page's main picture: its own address under /media, once the browser has drawn it. */
async function mainPicture(): Promise<string> {
  const image = shop.getByRole("main").locator("img").first();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  const src = new URL((await image.getAttribute("src"))!, STORE);
  return src.searchParams.get("url") ?? src.pathname;
}

const switchInShop = async (on: boolean) => {
  await admin.goto(`${ADMIN}/products`);
  await admin.getByRole("searchbox", { name: "Search by title or SKU" }).fill(TITLE);
  const control = admin.getByRole("switch", { name: `Show ${TITLE} in the shop` });
  await expect.poll(() => control.getAttribute("aria-checked")).toBe(String(!on));
  const saved = admin.waitForResponse((r) => r.request().method() !== "GET" && r.url().includes("/api/v1/admin/products/"));
  await control.click();
  expect((await saved).ok()).toBe(true);
};

beforeAll(async () => {
  browser = await chromium.launch({ channel: "chrome" });
  admin = await newPage();
  shop = await newPage();
});
afterAll(() => browser?.close());

describe("the shop, end to end", () => {
  let picture = "";
  let pictureHash = "";

  it("creates a thobe with a picture, sizes and colours", async () => {
    await logIn();

    await admin.goto(`${ADMIN}/colours`);
    for (const [name, hex] of [[WHITE, "#f4f2ec"], [BLACK, "#1c1c1c"]]) await addColour(name, hex);

    await admin.goto(`${ADMIN}/products/new`);
    await admin.getByLabel("Title").fill(TITLE);
    await admin.getByRole("combobox", { name: "Category" }).selectOption({ label: "Thobes" });
    await admin.getByLabel("Description").fill("A thobe made by the end-to-end test.");

    // The test makes its own picture: a screenshot of a drawn shape.
    const easel = await newPage(600);
    await easel.setContent('<body style="margin:0;background:#6b705c"><div style="margin:100px auto;width:240px;height:600px;background:#f4f2ec;border-radius:120px 120px 8px 8px"></div>');
    const png = await easel.screenshot();
    await easel.context().close();

    await button(admin, "Choose pictures").click();
    await dialog().locator('input[type="file"]').setInputFiles({ name: `thobe-${run}.png`, mimeType: "image/png", buffer: png });
    await dialog().getByText("1 of").waitFor();
    await button(dialog(), "Use selected").click();

    await admin.getByRole("textbox", { name: "Sizes" }).fill("M, L");
    for (const name of [WHITE, BLACK]) await admin.getByRole("checkbox", { name }).check();
    await button(admin, "Make variants").click();
    // The empty first variant goes.
    await button(admin.getByRole("alertdialog"), "Remove and make variants").click();

    const all = admin.getByRole("group", { name: "Set every variant at once" });
    await all.getByRole("textbox", { name: "Price (₹)", exact: true }).fill("1500");
    await all.getByRole("textbox", { name: "Sale price (₹)", exact: true }).fill("1200");
    await button(all, "Apply to all").click();

    await button(admin, "Save product").click();
    await admin.waitForURL(/\/products\/(?!new)[^/]+$/);
    const slug = await admin.getByRole("textbox", { name: "Web address" }).inputValue();
    expect(slug).toContain(run);
    productUrl = `${STORE}/products/${slug}`;
    expect(await admin.getByRole("group", { name: /^Variant \d/ }).count()).toBe(4);
  });

  it("starts tracking with 5 in stock and puts it in a home page product row", async () => {
    await button(admin, "Start counting stock").click();
    await dialog().getByRole("textbox", { name: new RegExp(`^M · ${WHITE}`) }).fill("5");
    await button(dialog(), "Start counting").click();
    await toast("Stock counting started");

    await admin.goto(`${ADMIN}/home/new/product_row`);
    await admin.getByRole("textbox", { name: "Heading" }).fill(ROW);
    await button(admin, "Add products").click();
    await dialog().getByRole("searchbox", { name: "Search by name or SKU" }).fill(TITLE);
    await button(dialog(), `Add ${TITLE}`).click();
    await button(dialog(), "Done").click();
    await button(admin, "Save section").click();
    await admin.waitForURL(`${ADMIN}/home`);
  });

  it("shows it in the store, with a WhatsApp message that says what was chosen", async () => {
    await expect.poll(homeCardText, CACHED).toContain("₹1,200");
    expect(await homeCardText()).not.toMatch(/Sold out|Only \d/);

    await openProduct();
    expect(await shop.getByRole("heading", { level: 1 }).innerText()).toBe(TITLE);
    expect(await stockLine()).toBe("");
    picture = await mainPicture();
    expect(picture).toMatch(/^\/media\//);
    pictureHash = await hashOf(picture);
    expect(pictureHash).toMatch(/^[0-9a-f]{64}$/);

    await button(shop, "Increase quantity").click();
    // Read from the link itself: WhatsApp is never opened.
    const link = new URL((await shop.getByRole("link", { name: "Buy on WhatsApp" }).getAttribute("href"))!);
    expect(link.origin + link.pathname).toBe(`https://wa.me/${WHATSAPP}`);
    expect(link.searchParams.get("text")).toBe(
      [
        "Assalamu alaikum, I would like to buy:",
        TITLE,
        "Size: M",
        `Colour: ${WHITE}`,
        "Price: ₹1,200",
        "Quantity: 2",
        "Total: ₹2,400",
        productUrl,
      ].join("\n"),
    );
  });

  it("says Only 3 left after 2 are removed", async () => {
    await removeStock(2, 3);
    await openProduct();
    expect(await stockLine()).toBe("Only 3 left");
    await expect.poll(homeCardText, CACHED).toContain("Only 3 left");
  });

  it("says Sold out after the last 3 are removed", async () => {
    await removeStock(3, 0);
    await openProduct();
    expect(await stockLine()).toBe("Sold out");
    await shop.getByRole("link", { name: "Ask on WhatsApp" }).waitFor();
    expect(await shop.getByRole("link", { name: "Buy on WhatsApp" }).count()).toBe(0);
    await expect.poll(homeCardText, CACHED).toContain("Sold out");
  });

  it("has a ledger that explains every unit", async () => {
    await admin.goto(`${ADMIN}/inventory?q=${encodeURIComponent(TITLE)}`);
    await admin.getByRole("button", { name: `More for ${TITLE}, ${VARIANT}` }).click();
    await admin.getByRole("menuitem", { name: "History of the whole product" }).click();
    await admin.waitForURL(/\/ledger\?productId=/);
    const table = admin.getByRole("table");
    await table.getByRole("cell", { name: "Opening stock", exact: true }).first().waitFor();

    const headers = await table.getByRole("columnheader").allInnerTexts();
    const at = (name: string) => headers.findIndex((header) => header.trim() === name);
    const number = (text: string) => Number(text.replace("−", "-").replace(/[+,]/g, ""));
    const entries = [];
    for (const row of (await table.getByRole("row").all()).slice(1)) {
      const cells = await row.getByRole("cell").allInnerTexts();
      entries.push({
        variant: cells[at("Item")].split("\n")[1],
        reason: cells[at("Reason")].trim(),
        change: number(cells[at("Change")]),
        balance: number(cells[at("Balance")]),
      });
    }

    // Newest first on screen.
    const mine = entries.filter((e) => e.variant === VARIANT).reverse();
    expect(mine.map(({ reason, change, balance }) => [reason, change, balance])).toEqual([
      ["Opening stock", 5, 5],
      ["Removed", -2, 3],
      ["Removed", -3, 0],
    ]);
    // Nothing else was ever in stock.
    expect(entries.filter((e) => e.variant !== VARIANT).every((e) => e.change === 0 && e.balance === 0)).toBe(true);
    expect(entries.reduce((sum, e) => sum + e.change, 0)).toBe(0);
  });

  it("disappears from the store when deactivated", async () => {
    await switchInShop(false);
    expect((await shop.goto(productUrl))!.status()).toBe(404);
    await expect.poll(homeCardText, CACHED).toBe("");
    await expect
      .poll(async () => {
        await shop.goto(`${STORE}/category/thobes`);
        return shop.getByRole("main").getByText(TITLE).count();
      }, CACHED)
      .toBe(0);
  });

  it("keeps its picture when every container is recreated", async () => {
    const before = compose("ps", "-q").trim().split("\n").sort();
    compose("up", "-d", "--force-recreate", "--wait");
    const after = compose("ps", "-q").trim().split("\n");
    expect(after).toHaveLength(before.length);
    expect(after.filter((id) => before.includes(id))).toEqual([]);

    await expect.poll(() => shop.goto(STORE).then((r) => r!.status(), () => 0), { timeout: 60_000 }).toBe(200);
    expect(await hashOf(picture)).toBe(pictureHash);

    // The login survives too (it is in the database): switch it back on and look at it.
    await switchInShop(true);
    await openProduct();
    expect(await mainPicture()).toBe(picture);
    expect(await stockLine()).toBe("Sold out");
    await switchInShop(false);

    expect(serverErrors).toEqual([]);
  });

  it("does not let a forged X-Forwarded-For reset the login limit", async () => {
    // A browser of its own, with no session, on the admin's own pages.
    const stranger = await newPage();
    await stranger.goto(`${ADMIN}/login`);
    const statuses = await stranger.evaluate(async () => {
      const seen: number[] = [];
      for (let attempt = 1; attempt <= 12; attempt += 1) {
        const response = await fetch("/api/v1/admin/auth/login", {
          method: "POST",
          // A different made-up address every time.
          headers: { "content-type": "application/json", "x-forwarded-for": `203.0.113.${attempt}` },
          body: JSON.stringify({ email: "nobody@example.com", password: "not-the-password" }),
        });
        seen.push(response.status);
      }
      return seen;
    });
    await stranger.context().close();
    // The counter is kept in memory; this lets the next run log in.
    compose("restart", "api");
    expect(statuses).toEqual([...Array(10).fill(401), 429, 429]);
  });
});

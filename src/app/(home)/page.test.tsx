import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import Home from "./page";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));
afterEach(cleanup);

describe("Home", () => {
  it("draws the sections the API returns", async () => {
    vi.mocked(apiGet).mockResolvedValue([{ id: "s", order: 0, active: true, type: "recommend_teaser", content: { heading: "From the CMS", text: "" } }]);
    render(await Home());
    expect(apiGet).toHaveBeenCalledWith("/store/home");
    expect(screen.getByRole("heading", { name: "From the CMS" })).toBeTruthy();
  });

  it("leaves a failed request to the error page", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("down"));
    await expect(Home()).rejects.toThrow("down");
  });
});

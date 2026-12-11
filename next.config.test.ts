// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

describe("rewrites", () => {
  it("forwards only the public API and uploaded images", async () => {
    vi.stubEnv("API_URL", "http://api.test:4001/");
    const { default: config } = await import("./next.config");
    await expect(config.rewrites!()).resolves.toEqual([
      { source: "/api/v1/store/:path*", destination: "http://api.test:4001/api/v1/store/:path*" },
      { source: "/media/:path*", destination: "http://api.test:4001/media/:path*" },
    ]);
  });
});

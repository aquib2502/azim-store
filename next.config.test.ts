// @vitest-environment node
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { describe, expect, it, vi } from "vitest";
import config from "./next.config";

describe("rewrites", () => {
  it("forwards only the public API and uploaded images", async () => {
    vi.stubEnv("API_URL", "http://api.test:4001/");
    await expect(config(PHASE_PRODUCTION_BUILD).rewrites!()).resolves.toEqual([
      { source: "/api/v1/store/:path*", destination: "http://api.test:4001/api/v1/store/:path*" },
      { source: "/media/:path*", destination: "http://api.test:4001/media/:path*" },
    ]);
  });
});

describe("API_URL", () => {
  it("is required for a production build", () => {
    vi.stubEnv("API_URL", "");
    expect(() => config(PHASE_PRODUCTION_BUILD)).toThrow("API_URL is not set");
  });

  it("is not required by next dev", () => {
    vi.stubEnv("API_URL", "");
    expect(() => config(PHASE_DEVELOPMENT_SERVER)).not.toThrow();
  });

  it("is not required by next typegen, which loads the config as a build does", () => {
    vi.stubEnv("API_URL", "");
    vi.spyOn(process, "argv", "get").mockReturnValue(["node", "next", "typegen"]);
    expect(() => config(PHASE_PRODUCTION_BUILD)).not.toThrow();
  });
});

// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { register } from "./instrumentation";

describe("server start", () => {
  const exit = () => vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    // Next sets this in the server it builds.
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
  });

  it("stops in production without SITE_URL", () => {
    const stopped = exit();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SITE_URL", "");
    register();
    expect(stopped).toHaveBeenCalledWith(1);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("SITE_URL is not set"));
  });

  it.each([
    ["production", "https://shop.example"],
    ["development", ""],
  ])("goes on in %s with SITE_URL '%s'", (mode, siteUrl) => {
    const stopped = exit();
    vi.stubEnv("NODE_ENV", mode);
    vi.stubEnv("SITE_URL", siteUrl);
    register();
    expect(stopped).not.toHaveBeenCalled();
  });
});

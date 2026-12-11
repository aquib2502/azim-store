import { describe, expect, it } from "vitest";
import { formatPaise } from "./money";

describe("formatPaise", () => {
  it("shows whole rupees without decimals", () => {
    expect(formatPaise(9000)).toBe("₹90");
    expect(formatPaise(0)).toBe("₹0");
  });
  it("groups the Indian way and keeps both paise digits", () => {
    expect(formatPaise(12345050)).toBe("₹1,23,450.50");
    expect(formatPaise(5)).toBe("₹0.05");
  });
  it("says so when there is no price", () => {
    expect(formatPaise(null)).toBe("Price on request");
  });
});

import { describe, expect, it } from "vitest";
import { formatPaise, percentOff } from "./money";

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

describe("percentOff", () => {
  it("is the whole percent saved", () => {
    expect(percentOff(9000, 7200)).toBe(20);
  });

  it("never rounds a saving up", () => {
    expect(percentOff(30000, 20000)).toBe(33);
    expect(percentOff(10000, 9999)).toBe(0);
  });

  it("is 0 when there is nothing to compare or nothing saved", () => {
    expect(percentOff(null, 7200)).toBe(0);
    expect(percentOff(9000, null)).toBe(0);
    expect(percentOff(9000, 9000)).toBe(0);
    expect(percentOff(9000, 9500)).toBe(0);
    expect(percentOff(0, 0)).toBe(0);
  });
});

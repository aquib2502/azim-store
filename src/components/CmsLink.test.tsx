import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import CmsLink from "./CmsLink";

afterEach(cleanup);
const draw = (href: string) => {
  render(<CmsLink href={href}>words</CmsLink>);
  return screen.getByText("words");
};

describe("CmsLink", () => {
  it.each(["/products", "#categories", "https://example.com", "tel:+910000000000", "mailto:a@example.com"])("follows %s", (href) => {
    expect(draw(href).getAttribute("href")).toBe(href);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    " javascript:alert(1)",
    "data:text/html,x",
    "http://example.com",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
    "products",
    "",
  ])("keeps the words but no address for %j", (href) => {
    expect(draw(href).getAttribute("href")).toBeNull();
  });
});

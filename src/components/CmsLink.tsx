import Link from "next/link";
import type { ComponentProps } from "react";

// A store path (not "//host", which is another site), an anchor, or one of three schemes.
const ALLOWED = /^(\/(?![/\\])|#|https:|tel:|mailto:)/i;

/**
 * A link the owner typed in the CMS: a store path, "#anchor", "https://", "tel:" or "mailto:".
 * Only store paths are routed by Next; web addresses open in a new tab. Anything else keeps its words
 * and loses its address. Browsers drop tabs and line breaks from addresses, so those are refused too.
 */
export default function CmsLink({ href, ...props }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (!ALLOWED.test(href) || /[\t\n\r]/.test(href)) return <a {...props} />;
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  const outside = href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href} {...outside} {...props} />;
}

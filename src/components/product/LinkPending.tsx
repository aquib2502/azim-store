"use client";

import { useLinkStatus } from "next/link";

/**
 * The product page has no loading.tsx (it would turn "not found" into a 200), so the card that was
 * clicked says it is on its way. Put inside the Link; it sits on the card's top edge.
 */
export default function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span role="status" className="absolute inset-x-0 top-0 h-1 bg-olive motion-safe:animate-pulse">
      <span className="sr-only">Loading</span>
    </span>
  );
}

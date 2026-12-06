"use client";

import { Bot } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// A small corner shortcut to the recommendation page, on every page except that one.
export default function AiLauncher() {
  if (usePathname() === "/recommend") return null;
  return (
    <Link
      href="/recommend"
      aria-label="AI recommendation"
      title="AI recommendation"
      className="fixed bottom-16 left-3 z-20 grid size-11 place-items-center rounded-[4px] border border-olive-deep bg-olive-deep text-ivory shadow-[0_8px_20px_-10px_rgb(29_32_28/0.6)] transition-colors duration-200 hover:bg-olive sm:left-6 sm:size-12"
    >
      <Bot className="size-5" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

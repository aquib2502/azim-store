"use client";

import { ArrowUpRight, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { telHref, whatsappHref } from "@/lib/shop";
import type { Settings } from "@/lib/types";

// A chat button in the right corner. There is no live bot, so the panel offers real ways to get help.
const optionsFor = ({ phone, whatsappNumber }: Settings) => [
  { label: "Find the right product", note: "Three short questions", href: "/recommend" },
  { label: "Browse all products", note: "Books, caps, miswak, attar", href: "/products" },
  { label: "Chat on WhatsApp", note: phone || `+${whatsappNumber}`, href: whatsappHref(whatsappNumber), external: true },
  ...(phone ? [{ label: "Call the shop", note: phone, href: telHref(phone), external: true }] : []),
];

export default function ChatWidget({ shop }: { shop: Settings }) {
  const [open, setOpen] = useState(false);
  const options = optionsFor(shop);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="fixed right-3 bottom-4 z-20 flex flex-col items-end gap-3 sm:right-6">
      {open && (
        <section
          id="chat-panel"
          aria-label="Chat"
          className="w-[min(20rem,calc(100vw-1.5rem))] rounded-[4px] border border-line bg-paper shadow-[0_24px_48px_-24px_rgb(29_32_28/0.55)]"
        >
          <header className="rounded-t-[4px] bg-olive-deep px-5 py-4 text-ivory">
            <p className="font-display text-xl leading-tight">How can we help?</p>
            <p className="mt-1 text-sm text-ivory/70">Pick one to get started.</p>
          </header>
          <ul className="divide-y divide-line p-1">
            {options.map((o) => (
              <li key={o.label}>
                <Link
                  href={o.href}
                  {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : { onClick: () => setOpen(false) })}
                  className="group flex min-h-14 items-center justify-between gap-3 rounded-[2px] px-4 py-2 transition-colors hover:bg-wash"
                >
                  <span>
                    <span className="block text-[0.9375rem] font-medium text-ink">{o.label}</span>
                    <span className="block text-sm text-muted">{o.note}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="size-4 shrink-0 text-brass transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button
        type="button"
        aria-label={open ? "Close chat" : "Chat with us"}
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-[4px] border border-olive-deep bg-olive-deep text-ivory shadow-[0_8px_20px_-10px_rgb(29_32_28/0.6)] transition-colors duration-200 hover:bg-olive sm:size-12"
      >
        {open ? <X className="size-5" strokeWidth={1.5} aria-hidden /> : <MessageCircle className="size-5" strokeWidth={1.5} aria-hidden />}
      </button>
    </div>
  );
}

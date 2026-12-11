"use client";

import { MessageCircle } from "lucide-react";
import { useTransition } from "react";
import { whatsappHref } from "@/lib/shop";
import { useShop } from "@/store/Providers";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const [retrying, startRetry] = useTransition();
  const { whatsappNumber } = useShop();
  return (
    <div className="wrap py-24" role="alert">
      <h1 className="text-4xl">This page did not load</h1>
      <p className="mt-3 max-w-prose text-muted">Something went wrong while fetching it. Try again in a moment, or ask us on WhatsApp.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" disabled={retrying} onClick={() => startRetry(retry)}>
          Try again
        </button>
        <a className="btn btn-secondary" href={whatsappHref(whatsappNumber)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden className="size-4" strokeWidth={1.5} /> Message on WhatsApp
        </a>
      </div>
    </div>
  );
}

"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import CartContents from "./cart/CartContents";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="drawer bg-paper text-ink" aria-labelledby="cart-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id="cart-title" className="text-2xl">Your cart</h2>
          <button type="button" onClick={onClose} aria-label="Close cart" className="grid size-11 place-items-center rounded-[4px] hover:bg-wash">
            <X className="size-5" />
          </button>
        </div>
        {/* Mounted only while open: each opening reads the cart afresh and forgets old messages. */}
        {open && <CartContents onNavigate={onClose} />}
      </div>
    </dialog>
  );
}

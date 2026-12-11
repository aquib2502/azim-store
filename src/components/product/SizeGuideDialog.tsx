"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { SizeGuide } from "@/lib/types";

/** A "Size guide" button and the table it opens. */
export default function SizeGuideDialog({ guide }: { guide: NonNullable<SizeGuide> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  // Closing the dialog itself (not just removing it) hands focus back to the button that opened it.
  const close = () => ref.current?.close();

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="min-h-11 text-sm font-medium text-olive underline underline-offset-4" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Size guide
      </button>

      {open && (
        <dialog ref={ref} className="guide m-auto max-h-[85dvh] w-[min(100%-2rem,34rem)] rounded-[4px] bg-paper p-0 text-ink backdrop:bg-ink/50" aria-labelledby={title} onClose={() => setOpen(false)} onClick={(e) => e.target === ref.current && close()}>
          <div className="flex items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-5">
            <h2 id={title} className="text-2xl">Size guide</h2>
            <button type="button" onClick={close} aria-label="Close size guide" className="grid size-11 shrink-0 place-items-center rounded-[4px] hover:bg-wash">
              <X className="size-5" />
            </button>
          </div>
          {/* A wide table scrolls inside the dialog, by touch or arrow keys. */}
          <div tabIndex={0} role="region" aria-labelledby={title} className="overflow-x-auto px-5 py-4">
            <table className="w-full border-collapse text-left text-[0.9375rem] tabular-nums">
              <thead>
                <tr className="border-b border-ink/25">
                  {guide.columns.map((column, i) => (
                    <th key={i} scope="col" className="py-2 pr-5 font-medium whitespace-nowrap last:pr-0">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guide.rows.map((row, r) => (
                  <tr key={r} className="border-b border-line">
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className="py-2.5 pr-5 font-medium whitespace-nowrap last:pr-0">{cell}</th>
                      ) : (
                        <td key={i} className="py-2.5 pr-5 text-muted last:pr-0">{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </dialog>
      )}
    </>
  );
}

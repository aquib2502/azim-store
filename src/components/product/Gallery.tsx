"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";

/** One large picture and, when there are more, the others to choose from. Key it by colour. */
export default function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const shown = images[index] ?? images[0];
  const alt = shown?.media.alt || name;

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[4px] bg-wash lg:max-h-[640px] lg:w-full">
        {shown &&
          (shown.display === "photo" ? (
            <Image key={shown.id} src={shown.media.path} alt={alt} fill sizes="(min-width: 1024px) 660px, 100vw" loading="eager" className="object-cover" />
          ) : (
            <span className="absolute inset-[8%]">
              <Image key={shown.id} src={shown.media.path} alt={alt} fill sizes="(min-width: 1024px) 660px, 100vw" loading="eager" className="object-shadow object-contain" />
            </span>
          ))}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={`Show picture ${i + 1} of ${images.length}`}
                aria-pressed={image === shown}
                onClick={() => setIndex(i)}
                className="relative block size-16 overflow-hidden rounded-[4px] border border-line bg-wash hover:border-ink/50 aria-pressed:border-ink aria-pressed:ring-1 aria-pressed:ring-ink sm:size-20"
              >
                <Image src={image.media.path} alt="" fill sizes="80px" className={image.display === "photo" ? "object-cover" : "object-contain p-1.5"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

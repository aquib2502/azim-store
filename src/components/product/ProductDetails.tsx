"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { categoryHref, whatsappHref } from "@/lib/shop";
import { stockMessage } from "@/lib/stock";
import type { PublicProduct, PublicVariant } from "@/lib/types";
import {
  clampQuantity,
  colourValues,
  galleryImages,
  matching,
  maxQuantity,
  priceSummary,
  selectVariant,
  sizeValues,
  type Choice,
} from "@/lib/variants";
import { addToCart } from "@/store/add-to-cart";
import type { AppStore } from "@/store/index";
import { useShop } from "@/store/Providers";
import QuantitySelector from "../QuantitySelector";
import Gallery from "./Gallery";
import OptionPicker, { type Option } from "./OptionPicker";
import Price from "./Price";
import SizeGuideDialog from "./SizeGuideDialog";

/** The label of the variant that has no size or colour while others do. */
const PLAIN = "Standard";

const soldOutAll = (variants: PublicVariant[]) => variants.length > 0 && variants.every((v) => v.stock.state === "sold_out");

/** A single value is no choice, and a pick that a refresh has removed is no longer one. */
const settle = (values: (string | null)[], pick: Choice): Choice =>
  values.length === 1 ? values[0] : values.find((value) => value === pick);

type Outcome = { ok: boolean; text: string };

export default function ProductDetails({ product }: { product: PublicProduct }) {
  const { variants } = product;
  const shop = useShop();
  const router = useRouter();
  const dispatch = useDispatch<AppStore["dispatch"]>();
  const [sizePick, setSizePick] = useState<Choice>(undefined);
  const [colourPick, setColourPick] = useState<Choice>(undefined);
  const [wanted, setWanted] = useState(1);
  const [adding, setAdding] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const sizes = sizeValues(variants);
  const colours = colourValues(variants);
  const colourIds = colours.map((c) => c?.id ?? null);
  const size = settle(sizes, sizePick);
  const colourId = settle(colourIds, colourPick);

  const variant = size !== undefined && colourId !== undefined ? selectVariant(variants, size, colourId) : null;
  const matches = matching(variants, size, colourId);
  const untouched = size === undefined && colourId === undefined;
  // Before a variant is settled, say only what is true of every one still possible.
  const stock =
    variant?.stock ??
    (untouched ? product.stock : soldOutAll(matches) ? ({ state: "sold_out", remaining: null } as const) : null);
  const soldOut = stock?.state === "sold_out";
  const note = stock && stockMessage(stock);
  const max = variant ? maxQuantity(variant.stock) : maxQuantity({ state: "in_stock", remaining: null });
  const quantity = clampQuantity(wanted, max);

  const hasSizes = sizes.some((s) => s !== null);
  const hasColours = colourIds.some((c) => c !== null);
  const sizeOptions: Option[] = sizes.map((value) => {
    const these = matching(variants, value, colourId);
    return { value, label: value ?? PLAIN, made: these.length > 0, soldOut: soldOutAll(these) };
  });
  const colourOptions: Option[] = colours.map((colour) => {
    const value = colour?.id ?? null;
    const these = matching(variants, size, value);
    return { value, label: colour?.name ?? PLAIN, hex: colour?.hex, made: these.length > 0, soldOut: soldOutAll(these) };
  });
  const blocked = [...sizeOptions, ...colourOptions].some((o) => !o.made);
  const missing = [size === undefined && "size", colourId === undefined && "colour"].filter(Boolean).join(" and ");

  const colourName = colours.find((c) => c?.id === colourId)?.name;
  const gallery = galleryImages(product.images, colourId);
  const guide = product.sizeGuide;

  /** Applies a choice, bringing the quantity within what the newly settled variant allows. */
  function choose(nextSize: Choice, nextColour: Choice) {
    setSizePick(nextSize);
    setColourPick(nextColour);
    setOutcome(null);
    const s = settle(sizes, nextSize);
    const c = settle(colourIds, nextColour);
    const next = s !== undefined && c !== undefined ? selectVariant(variants, s, c) : null;
    if (next) setWanted(clampQuantity(quantity, maxQuantity(next.stock)));
  }

  async function add() {
    if (!variant || adding) return;
    setAdding(true);
    setOutcome(null);
    try {
      const { added, total, available } = await addToCart(dispatch, { variantId: variant.id, quantity, max });
      if (!available) {
        setOutcome({ ok: false, text: "This item has just sold out." });
        router.refresh();
      } else if (added === 0) {
        setOutcome({ ok: false, text: `Your cart already has ${total}, the most you can add.` });
      } else if (added < quantity) {
        setOutcome({ ok: true, text: `Added ${added}. Your cart now has ${total}, the most you can add.` });
        router.refresh();
      } else {
        setOutcome({ ok: true, text: `Added ${added} to your cart. This demo does not place orders.` });
      }
    } catch (error) {
      const { status, data } = error as { status?: unknown; data?: { error?: { code?: string; message?: string } } };
      if (status === 404) {
        setOutcome({ ok: false, text: "This item is no longer available." });
        router.refresh();
      } else {
        const refusal = data?.error?.code === "VALIDATION" ? data.error.message : undefined;
        setOutcome({ ok: false, text: refusal ?? "That did not reach your cart. Try again." });
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
      <div>
        <Gallery key={colourId ?? "all"} images={gallery.images} name={colourName ? `${product.title}, ${colourName}` : product.title} />
        {gallery.borrowed && <p className="mt-2 text-sm text-muted">No photo of {colourName} yet. These show other colours.</p>}
      </div>

      <div className="lg:py-6">
        <Link href={categoryHref(product.category.slug)} className="text-link">{product.category.shortName}</Link>
        <h1 className="mt-1 text-3xl leading-tight sm:text-[2.5rem]">{product.title}</h1>
        <div className="mt-4">
          <Price {...priceSummary(variant ? [variant] : matches.length ? matches : variants)} large />
        </div>
        <p aria-live="polite" className={`mt-2 min-h-6 font-medium ${stock?.state === "low" ? "text-brass" : "text-ink"}`}>{note}</p>

        {(hasColours || hasSizes) && (
          <div className="mt-4 space-y-5">
            {hasColours && (
              <OptionPicker title="Colour" options={colourOptions} selected={colourId} onSelect={(value) => choose(sizePick, value)} />
            )}
            {hasSizes && (
              <OptionPicker
                title="Size"
                options={sizeOptions}
                selected={size}
                onSelect={(value) => choose(value, colourPick)}
                action={guide && guide.columns.length > 0 && guide.rows.length > 0 && <SizeGuideDialog guide={guide} />}
              />
            )}
            {blocked && (
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
                Faded options are not made in that combination.
                <button type="button" className="min-h-11 font-medium text-olive underline underline-offset-4" onClick={() => choose(undefined, undefined)}>
                  Clear choices
                </button>
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {!soldOut && <QuantitySelector value={quantity} max={max} onChange={setWanted} label={product.title} />}
          {/* Not disabled while adding: that would drop a keyboard user's focus. */}
          <button type="button" className="btn btn-primary min-w-48 flex-1 aria-disabled:opacity-60 sm:flex-none" disabled={soldOut || !variant} aria-disabled={adding || undefined} onClick={add}>
            {soldOut ? "Sold out" : adding ? "Adding" : "Add to cart"}
          </button>
        </div>
        {!soldOut && missing && <p className="mt-2 text-sm text-muted">Choose a {missing} to add this to your cart.</p>}
        <p role="status" className={`mt-3 min-h-6 text-sm font-medium ${outcome?.ok ? "text-olive" : "text-ink"}`}>
          {outcome && (
            <span className="inline-flex items-start gap-2">
              {outcome.ok && <Check className="mt-0.5 size-4 shrink-0" aria-hidden />}
              {outcome.text}
            </span>
          )}
        </p>

        {product.description && <p className="mt-3 max-w-[60ch] leading-relaxed whitespace-pre-line text-muted">{product.description}</p>}

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-muted">Questions about price or availability?</p>
          <a href={whatsappHref(shop.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="text-link">Message {shop.shopName} on WhatsApp</a>
        </div>
      </div>
    </div>
  );
}

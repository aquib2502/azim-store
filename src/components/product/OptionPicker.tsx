import { useId, type ReactNode } from "react";

export type Option = {
  value: string | null;
  label: string;
  /** A colour's hex, drawn beside its name. */
  hex?: string;
  /** False when no variant has this value together with the other choice. */
  made: boolean;
  soldOut: boolean;
};

type Props = {
  title: string;
  options: Option[];
  selected: string | null | undefined;
  /** `undefined` when the chosen option is pressed again. */
  onSelect: (value: string | null | undefined) => void;
  action?: ReactNode;
};

/** Size or colour as a row of toggle buttons. Every colour is named, not only shown. */
export default function OptionPicker({ title, options, selected, onSelect, action }: Props) {
  const id = useId();
  const chosen = options.find((o) => o.value === selected);

  return (
    <div role="group" aria-labelledby={id}>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p id={id} className="font-medium">
          {title}
          {chosen && <span className="font-normal text-muted">: {chosen.label}</span>}
        </p>
        {action}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value ?? ""}
            type="button"
            aria-pressed={option.value === selected}
            disabled={!option.made}
            // With a single option there is no choice to take back.
            onClick={() => onSelect(option.value === selected && options.length > 1 ? undefined : option.value)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[4px] border border-ink/25 px-3.5 text-left text-[0.9375rem] font-medium hover:border-ink disabled:border-dashed disabled:border-line disabled:opacity-40 aria-pressed:border-olive aria-pressed:bg-olive aria-pressed:text-white ${option.made && option.soldOut ? "border-dashed text-muted" : ""}`}
          >
            {option.hex && (
              <span aria-hidden className="size-4 shrink-0 rounded-full border border-ink/25 ring-1 ring-white/70" style={{ backgroundColor: option.hex }} />
            )}
            <span className={option.made && option.soldOut ? "line-through" : undefined}>{option.label}</span>
            {(!option.made || option.soldOut) && <span className="sr-only">, {option.made ? "sold out" : "not available"}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { searchTerm } from "@/lib/listing";
import SearchBar from "../SearchBar";
import { useListing } from "./ListingState";

const PAUSE_MS = 350;

export default function SearchBox() {
  const { query, loaded, cleared, apply } = useListing();
  const value = loaded.q ?? "";
  // `seen` is the address's search, `sent` what this box has asked for, `outside` counts changes made elsewhere.
  const [box, setBox] = useState({ text: value, seen: value, sent: [] as string[], outside: 0, cleared });

  // The box is only overwritten when the address changed from outside (Back, the masthead search,
  // "Clear"). Our own search coming back must not undo what has been typed since.
  if (cleared !== box.cleared) {
    setBox({ text: "", seen: value, sent: [], outside: box.outside + 1, cleared });
  } else if (value !== box.seen) {
    const index = box.sent.indexOf(value);
    if (index !== -1 || value === searchTerm(box.text)) setBox({ ...box, seen: value, sent: box.sent.slice(index + 1) });
    else setBox({ ...box, text: value, seen: value, sent: [], outside: box.outside + 1 });
  }

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // One visit to the box makes one history entry, so Back leaves the search in one step.
  const pushed = useRef(false);
  useEffect(() => {
    pushed.current = false;
    return () => clearTimeout(timer.current);
  }, [box.outside]);

  function send(text: string) {
    clearTimeout(timer.current);
    const q = searchTerm(text);
    if (q === (query.q ?? "")) return;
    setBox((b) => ({ ...b, sent: [...b.sent, q] }));
    apply({ q }, { replace: pushed.current });
    pushed.current = true;
  }

  function change(text: string) {
    setBox((b) => ({ ...b, text }));
    clearTimeout(timer.current);
    // The clear button empties the box in one go; there is nothing more to wait for.
    if (!text) send(text);
    else timer.current = setTimeout(() => send(text), PAUSE_MS);
  }

  return (
    <form
      role="search"
      aria-label="Search this list"
      className="flex min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        send(box.text);
      }}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) pushed.current = false;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) send(box.text);
      }}
    >
      <SearchBar value={box.text} onChange={change} />
    </form>
  );
}

import Link from "next/link";
import type { PublicSection } from "@/lib/types";
import SectionRenderer, { onWash, WashBand, WashContent } from "./SectionRenderer";

/** Neighbouring wash sections are drawn together; every other section stands alone. */
function bands(sections: PublicSection[]) {
  const groups: PublicSection[][] = [];
  for (const section of sections) {
    const last = groups.at(-1);
    if (last && onWash(section) && onWash(last[0])) last.push(section);
    else groups.push([section]);
  }
  return groups;
}

export default function HomeSections({ sections }: { sections: PublicSection[] }) {
  // The owner has switched every section off.
  if (!sections.length) {
    return (
      <div className="wrap py-24">
        <h1 className="text-4xl">Everything in the shop</h1>
        <Link href="/products" className="btn btn-primary mt-8">Browse all products</Link>
      </div>
    );
  }

  const categories = sections.find((section) => section.type === "category_tiles");
  return bands(sections).map((group) => {
    const [first] = group;
    // Ids may repeat, so the position is part of the key.
    const key = `${first.id}-${sections.indexOf(first)}`;
    if (onWash(first)) {
      return (
        <WashBand key={key}>
          {group.map((section, i) => (
            <WashContent key={`${section.id}-${i}`} section={section} />
          ))}
        </WashBand>
      );
    }
    return <SectionRenderer key={key} section={first} anchor={first === categories ? "categories" : undefined} />;
  });
}

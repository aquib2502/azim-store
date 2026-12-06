import { BookOpenCheck, LayoutGrid, Search } from "lucide-react";

const points = [
  { icon: LayoutGrid, title: "Books, caps, miswak and fragrance", text: "Browse each category on its own, or see everything at once." },
  { icon: Search, title: "Search and filter", text: "Look up namaz, dua or topi, sort by name, or narrow by category." },
  { icon: BookOpenCheck, title: "Three-question finder", text: "Answer three short questions and get matching products, each with a reason." },
];

export default function WhyShop() {
  return (
    <section className="border-t border-line py-16 sm:py-24">
      <div className="wrap">
        <h2 className="h-section">Finding what you need</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden className="size-6 text-olive" strokeWidth={1.5} />
              <h3 className="mt-4 text-xl">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { formatPaise } from "./money";

// How every customer buys: a WhatsApp chat with the message already written. Nothing is saved here.

export type MessageLine = {
  title: string;
  size: string | null;
  colour: string | null;
  unitPricePaise: number | null;
  quantity: number;
  url: string;
};

/** wa.me links much longer than this are not reliably opened. */
const MAX_ENCODED = 4000;

/** A line break inside a name would read as another field. */
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const naming = ({ title, size, colour }: Pick<MessageLine, "title" | "size" | "colour">) => [
  oneLine(title),
  ...(size ? [`Size: ${oneLine(size)}`] : []),
  ...(colour ? [`Colour: ${oneLine(colour)}`] : []),
];

const details = (line: MessageLine) => [
  ...naming(line),
  `Price: ${line.unitPricePaise === null ? "on request" : formatPaise(line.unitPricePaise)}`,
  `Quantity: ${line.quantity}`,
];

function write(lines: MessageLine[], links: boolean): string {
  const priced = lines.filter((l) => l.unitPricePaise !== null);
  const total = formatPaise(priced.reduce((sum, l) => sum + l.unitPricePaise! * l.quantity, 0));
  const greeting = "Assalamu alaikum, I would like to buy:";

  if (lines.length === 1) {
    const [line] = lines;
    return [greeting, ...details(line), ...(priced.length ? [`Total: ${total}`] : []), ...(links ? [line.url] : [])].join("\n");
  }

  const blocks = lines.map((line, i) => {
    const [title, ...rest] = details(line);
    return [`${i + 1}. ${title}`, ...rest, ...(links ? [line.url] : [])].join("\n");
  });
  // With nothing priced there is no sum to give.
  if (priced.length === lines.length) blocks.push(`Total: ${total}`);
  else if (priced.length) blocks.push(`Total of priced items: ${total} (others on request)`);
  return `${greeting}\n${blocks.join("\n\n")}`;
}

/** Every item is always listed; a cart too long for a link loses the product links instead. */
export function buildWhatsAppMessage(lines: MessageLine[]): string {
  const full = write(lines, true);
  return encodeURIComponent(full).length > MAX_ENCODED ? write(lines, false) : full;
}

/** For something that cannot be bought as it is. */
export const buildEnquiryMessage = (item: Pick<MessageLine, "title" | "size" | "colour" | "url">) =>
  [
    "Assalamu alaikum, I would like to ask about:",
    ...naming(item),
    "It is shown as sold out. Will it be available again?",
    item.url,
  ].join("\n");

export const buildWhatsAppUrl = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

/** `siteUrl` has no trailing slash (see lib/api-url). */
export const productUrl = (siteUrl: string, slug: string) => `${siteUrl}/products/${encodeURIComponent(slug)}`;

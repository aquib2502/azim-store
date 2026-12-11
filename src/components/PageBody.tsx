import Link from "next/link";
import Markdown, { type Components } from "react-markdown";

const components: Components = {
  // The page's title is the one h1.
  h1: "h2",
  // A long line scrolls inside its box, so the box has to take the keyboard's focus.
  pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
  a: ({ href, title, children }) => {
    // An address that was refused arrives empty: keep the words, without a link that goes nowhere.
    if (!href) return <>{children}</>;
    if (/^\/(?!\/)/.test(href)) return <Link href={href} title={title}>{children}</Link>;
    const outside = /^(https?:)?\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return <a href={href} title={title} {...outside}>{children}</a>;
  },
};

/**
 * The owner's Markdown, read as the admin preview reads it: no plugins, HTML typed in the text is not
 * run, and links with schemes such as javascript: lose their address.
 */
export default function PageBody({ children }: { children: string }) {
  return (
    <div className="prose-page">
      <Markdown components={components}>{children}</Markdown>
    </div>
  );
}

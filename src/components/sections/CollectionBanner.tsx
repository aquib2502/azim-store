import Image from "next/image";
import CmsLink from "@/components/CmsLink";
import type { PublicSection } from "@/lib/types";

type Content = Extract<PublicSection, { type: "collection_banner" }>["content"];

/** Sits on the wash band that SectionRenderer or HomeSections draws around it. */
export default function CollectionBanner({ content }: { content: Content }) {
  const { sectionHeading, heading, text, button, media } = content;
  return (
    <div className="not-first:mt-16">
      <h2 className="h-section">{sectionHeading}</h2>
      <div className={`mt-10 grid gap-8 rounded-[4px] bg-olive p-6 text-white sm:p-10 ${media.length ? "lg:grid-cols-[1fr_2fr] lg:items-center" : ""}`}>
        <div className={media.length ? "" : "max-w-xl"}>
          <h3 className="text-3xl break-words">{heading}</h3>
          {text && <p className="mt-3 text-white/85">{text}</p>}
          <CmsLink href={button.href} className="btn mt-6 max-w-full border-white bg-white py-2 text-center whitespace-normal! text-olive-deep hover:bg-sand">
            {button.label}
          </CmsLink>
        </div>
        {media.length > 0 && (
          // Each picture keeps a fifth of the row (a third on phones), so fewer of them stay the same size.
          <ul className="flex justify-center gap-3">
            {media.map((picture, i) => (
              <li
                key={`${picture.id}-${i}`}
                className={`relative aspect-[2/3] w-[calc((100%-1.5rem)/3)] sm:w-[calc((100%-3rem)/5)] ${i > 2 ? "hidden sm:block" : ""}`}
              >
                <Image src={picture.path} alt="" fill sizes="(min-width: 640px) 160px, 30vw" className="object-shadow object-contain object-bottom" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

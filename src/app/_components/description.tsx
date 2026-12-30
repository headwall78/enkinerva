import type { PortableTextComponents } from "next-sanity";
import { externalLinkProps } from "@/lib/external-link";
import { NewTabNote } from "@/components/NewTabNote";

/**
 * How a description (Portable Text) renders on a detail page: Text/Large paragraphs at the same
 * 60ch measure as the header summary, links underlined. Shared by event and group pages.
 */
export const descriptionComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="max-w-[60ch] font-body text-large">{children}</p>,
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value?.href} {...externalLinkProps(value?.href)} className="underline">
        {children}
        <NewTabNote href={value?.href} />
      </a>
    ),
  },
};

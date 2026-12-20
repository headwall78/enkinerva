import type { PortableTextComponents } from "next-sanity";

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
      <a href={value?.href} className="underline" rel="noopener noreferrer">
        {children}
      </a>
    ),
  },
};

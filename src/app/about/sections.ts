/**
 * The About page's seven sections, in one place: the contents list and the page's headings both
 * read it. The id is the section's anchor (/about#who-its-for), so changing one breaks links.
 */
export const aboutSections = [
  { id: "what-this-is", number: "01", title: "What this is" },
  { id: "who-its-for", number: "02", title: "Who it’s for" },
  { id: "what-gets-listed", number: "03", title: "What gets listed" },
  { id: "how-entries-are-checked", number: "04", title: "How entries are checked" },
  { id: "who-runs-it", number: "05", title: "Who runs it" },
  { id: "suggest-an-entry", number: "06", title: "Suggest an entry" },
  { id: "how-this-site-was-built", number: "07", title: "How this site was built" },
] as const;

export type AboutSectionId = (typeof aboutSections)[number]["id"];

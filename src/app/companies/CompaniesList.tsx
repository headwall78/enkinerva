"use client";

import { useMemo, useState } from "react";
import { CollectionListHeader } from "@/components/CollectionListHeader";
import { ListRow } from "@/components/ListRow";
import { NoMatches } from "@/components/NoMatches";
import { Tag } from "@/components/Tag";
import { matches, searchWords, companyText } from "@/lib/search";
import {
  companyKindLabel,
  companyKindShort,
  companyKindValues,
  companyNumbers,
  joinMeta,
  locationLine,
} from "@/sanity/format";
import type { CompanyListItem } from "@/sanity/company";

/**
 * The companies list, in the two forms the other lists have:
 * - column: the desktop list column (Design > "Companies / Detail / Desktop", 10403:9955).
 *   Flat and A–Z, no headings (docs/data-model.md). Rows show the short kind over a running
 *   number ("Studio 03"), kind · neighborhood, area, and the first site stack tool as the tag.
 * - page: the mobile list page. Figma has no mobile Companies list, so it follows the Places
 *   page: kind chips that scroll sideways, and the meta drops the kind the chips already show
 *   but keeps the stack, since the mobile row has no tag.
 */
export type CompaniesListProps = {
  companies: CompanyListItem[];
  variant: "column" | "page";
  /** Slug of the company open in the detail panel */
  selectedSlug?: string | null;
};

export function CompaniesList({ companies, variant, selectedSlug }: CompaniesListProps) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string | null>(null);
  const isColumn = variant === "column";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  const numbers = useMemo(() => companyNumbers(companies), [companies]);
  const ordered = useMemo(
    () => [...companies].sort((a, b) => (numbers.get(a._id) ?? "").localeCompare(numbers.get(b._id) ?? "")),
    [companies, numbers],
  );
  // Kinds that have at least one company, in the schema's order.
  const kinds = useMemo(
    () => companyKindValues.filter((value) => companies.some((company) => company.kind === value)),
    [companies],
  );

  const words = searchWords(query);
  const shown = ordered.filter(
    (company) => (isColumn || !kind || company.kind === kind) && matches(companyText(company), words),
  );

  return (
    <div className="flex flex-col">
      <CollectionListHeader
        variant={variant}
        eyebrow="04 / Collection"
        title="Companies"
        countLabel={`${companies.length} ${companies.length === 1 ? "company" : "companies"}`}
        description="Bay Area companies where design engineering visibly happens."
        searchLabel="Search companies"
        query={query}
        onQueryChange={setQuery}
        showSearch={companies.length > 0}
      />

      {!isColumn && kinds.length > 1 && (
        <div
          role="group"
          aria-label="Kind"
          className="flex gap-xtiny overflow-x-auto px-xxsmall pb-xxsmall [scrollbar-width:none]"
        >
          {[null, ...kinds].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className="shrink-0 cursor-pointer"
            >
              <Tag text={value ? companyKindLabel(value) : "All"} variant={kind === value ? "selected" : "outline"} />
            </button>
          ))}
        </div>
      )}

      {companies.length === 0 && (
        <p className={`font-body text-small text-text-secondary ${gutter}`}>No companies listed yet.</p>
      )}

      {companies.length > 0 && shown.length === 0 && (
        <NoMatches
          heading={`Nothing matches${words.length ? ` “${query.trim()}”` : " that kind"}.`}
          hint="Search looks at company names, summaries, why they're listed, kinds, locations, topics and site stacks."
          onClear={() => {
            setQuery("");
            setKind(null);
          }}
          searched={query}
          kind="company"
          gutter={gutter}
        />
      )}

      {shown.length > 0 && (
        <ul>
          {shown.map((company) => (
            <li key={company._id}>
              <ListRow
                href={`/companies/${company.slug}`}
                name={company.name}
                dateTop={companyKindShort(company.kind) ?? "Company"}
                dateMain={numbers.get(company._id) ?? "—"}
                meta={
                  isColumn
                    ? joinMeta(companyKindLabel(company.kind), locationLine(company.neighborhood, company.area))
                    : joinMeta(locationLine(company.neighborhood, company.area), company.stack?.[0])
                }
                tag={company.stack?.[0] ?? undefined}
                size={isColumn ? "desktop" : "mobile"}
                selected={company.slug === selectedSlug}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

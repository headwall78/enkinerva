import { Fragment, type ReactNode, type Ref } from "react";

/**
 * Form message: the box at the top of a form that didn't go through.
 * Figma: Components (cauliflower) > Form message (10398:6946).
 *
 * The form moves focus here after a failed send, so keyboard and screen reader users land on it.
 * There's no success version: success is the thank-you that replaces the form.
 */
export type FormMessageProps = { ref?: Ref<HTMLDivElement> } & (
  | {
      /** The fields to fix, in page order. Each links to its field, whose id is its name. */
      fields: { name: string; label: string }[];
    }
  | { eyebrow: string; children: ReactNode }
);

const listFormat = new Intl.ListFormat("en");

export function FormMessage({ ref, ...props }: FormMessageProps) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="scroll-mt-field flex flex-col gap-xtiny border-default border-accent-alternate bg-background-primary px-small py-xxsmall outline-none"
    >
      {"fields" in props ? (
        <>
          <Eyebrow>
            {props.fields.length === 1 ? "1 thing to fix" : `${props.fields.length} things to fix`}
          </Eyebrow>
          <p className="font-body text-small text-text-primary">
            <FieldLinks fields={props.fields} /> {props.fields.length === 1 ? "needs" : "need"} another look.
          </p>
        </>
      ) : (
        <>
          <Eyebrow>{props.eyebrow}</Eyebrow>
          <div className="font-body text-small text-text-primary">{props.children}</div>
        </>
      )}
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-heading text-label uppercase text-accent-alternate">
      <span aria-hidden="true">! </span>
      {children}
    </p>
  );
}

/** "Name, Link and Starts", with each name a link. */
function FieldLinks({ fields }: { fields: { name: string; label: string }[] }) {
  let next = 0;
  return listFormat.formatToParts(fields.map(({ label }) => label)).map((part, index) => {
    if (part.type !== "element") return <Fragment key={index}>{part.value}</Fragment>;
    const field = fields[next++];
    return (
      <a key={index} href={`#${field.name}`} className="text-link-primary underline">
        {field.label}
      </a>
    );
  });
}

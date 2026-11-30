/**
 * Renders a structured-data block.
 *
 * The content is our own static object from `src/lib/seo.ts`, never user input,
 * so there is nothing here that could be injected. `<` is still escaped as a
 * belt-and-braces measure against a stray value ever closing the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

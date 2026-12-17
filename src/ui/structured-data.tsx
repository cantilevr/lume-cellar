type Props = {
  /** A schema.org thing, with its `@context`. */
  data: Record<string, unknown>;
};

/**
 * A page's structured data, as JSON-LD, for search engines. `<` is escaped, so a value that writes
 * `</script>` can't close the tag. A data block isn't run, so it needs no nonce.
 */
function StructuredData({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }}
    />
  );
}

export { StructuredData };

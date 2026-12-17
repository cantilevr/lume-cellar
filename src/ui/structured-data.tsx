type Props = {
  /** With its `@context`, which this doesn't add. */
  data: Record<string, unknown>;
};

/**
 * `<` is escaped, so a value that writes `</script>` can't close the tag. A data block isn't run, so
 * it needs no nonce.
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

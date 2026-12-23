type Props = {
  // With its `@context`, which this doesn't add.
  data: Record<string, unknown>;
};

function StructuredData({ data }: Props) {
  return (
    <script
      // A data block isn't run, so it needs no nonce.
      type="application/ld+json"
      // `<` escaped, so a value that writes `</script>` can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }}
    />
  );
}

export { StructuredData };

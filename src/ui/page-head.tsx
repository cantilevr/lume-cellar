type Props = {
  title: string;
  /** Whether to say `noindex`: not on a 404, where Next.js says it already. */
  noindex: boolean;
};

/**
 * The page's title, and `noindex` where asked, for a page that can't export metadata: a Client
 * Component's, or a not-found page below the root's, whose `generateMetadata` Next.js ignores.
 */
function PageHead({ title, noindex }: Props) {
  return (
    <>
      <title>{title}</title>
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
}

export { PageHead };

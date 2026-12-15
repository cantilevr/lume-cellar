type Props = {
  title: string;
};

/** The page's title, and noindex, for a page that can't export metadata: a Client Component's. */
function PageHead({ title }: Props) {
  return (
    <>
      <title>{title}</title>
      <meta name="robots" content="noindex" />
    </>
  );
}

export { PageHead };

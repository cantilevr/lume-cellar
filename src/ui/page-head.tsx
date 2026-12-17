type Props = {
  title: string;
  /** Not on a 404, where Next.js says it already. */
  noindex: boolean;
};

function PageHead({ title, noindex }: Props) {
  return (
    <>
      <title>{title}</title>
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
}

export { PageHead };

type Props = {
  /** The product's `Gallery`. */
  media: React.ReactNode;
  /** The product's parts, one under the other. */
  children: React.ReactNode;
  /** Under the parts: full width on phones, its own width wider. */
  action?: React.ReactNode;
};

/** A product's page: the photo above its parts on phones, beside them wider. */
function ProductLayout({ media, children, action }: Props) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
      {media}
      <div className="flex flex-col gap-6">
        {children}
        {action && <div className="flex flex-col md:self-start">{action}</div>}
      </div>
    </div>
  );
}

export { ProductLayout };

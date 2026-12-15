type Props = {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
};

/** A seller's page: the header, the page's own content, and the footer at the bottom. */
function ShopPage({ header, footer, children }: Props) {
  return (
    <div className="flex min-h-svh flex-col">
      {header}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 md:gap-8 md:px-8 md:py-8">
        {children}
      </main>
      {footer}
    </div>
  );
}

export { ShopPage };

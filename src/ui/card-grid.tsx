type Props = {
  /** `ProductCard`s. */
  children: React.ReactNode;
};

/** Cards in rows: two on a phone, four wider. */
function CardGrid({ children }: Props) {
  return <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">{children}</ul>;
}

export { CardGrid };

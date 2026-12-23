type Props = {
  lines: React.ReactNode;
  summary: React.ReactNode;
};

/** The lines, and their summary under them on phones, beside them from `md`. */
function CartLayout({ lines, summary }: Props) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-10">
      <div className="flex flex-col gap-3">{lines}</div>
      {summary}
    </div>
  );
}

export { CartLayout };

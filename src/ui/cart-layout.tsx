type Props = {
  lines: React.ReactNode;
  summary: React.ReactNode;
};

function CartLayout({ lines, summary }: Props) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_20rem] md:items-start md:gap-10">
      <div className="flex flex-col gap-3">{lines}</div>
      {summary}
    </div>
  );
}

export { CartLayout };

type Props = {
  media: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
};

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

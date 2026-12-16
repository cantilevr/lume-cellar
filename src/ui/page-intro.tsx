type Props = {
  title: string;
  action?: React.ReactNode;
};

/** A page's title, with an action beside it, or under it on phones. */
function PageIntro({ title, action }: Props) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
      {action}
    </div>
  );
}

export { PageIntro };

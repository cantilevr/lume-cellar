type Link = {
  label: string;
  href: string;
};

type Props = {
  madeWith: Link;
  privacy: Link;
  notice: string;
};

/** The small footer under a seller's every page: lume's site, its privacy policy and a notice. */
function SiteFooter({ madeWith, privacy, notice }: Props) {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground md:px-8 md:py-5">
        <div className="flex gap-4">
          <a href={madeWith.href} className="hover:text-foreground">
            {madeWith.label}
          </a>
          <a href={privacy.href} className="underline underline-offset-4 hover:text-foreground">
            {privacy.label}
          </a>
        </div>
        <p>{notice}</p>
      </div>
    </footer>
  );
}

export { SiteFooter };

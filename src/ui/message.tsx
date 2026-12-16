import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/empty";

type Props = {
  title: string;
  icon?: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
};

/** A message in place of a page's content, its title the page's heading, centred in the space left. */
function Message({ title, icon, description, action }: Props) {
  return (
    <Empty>
      <EmptyHeader>
        {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
        <EmptyTitle>
          <h1>{title}</h1>
        </EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

export { Message };

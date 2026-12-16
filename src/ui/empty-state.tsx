import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/empty";

type Props = {
  icon: React.ReactNode;
  title: string;
  description?: string;
  /** What the buyer can do about it: "Clear filters". */
  action?: React.ReactNode;
};

/** In place of a list with nothing in it: an icon, a title, a line and an action, where given. */
function EmptyState({ icon, title, description, action }: Props) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>
          <h2>{title}</h2>
        </EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

export { EmptyState };

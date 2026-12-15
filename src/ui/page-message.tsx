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

function PageMessage({ title, icon, description, action }: Props) {
  return (
    <main className="flex min-h-svh">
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
    </main>
  );
}

export { PageMessage };

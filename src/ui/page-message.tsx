import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/ui/empty";

type Props = {
  title: string;
  description?: string;
};

function PageMessage({ title, description }: Props) {
  return (
    <main className="flex min-h-svh">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>
            <h1>{title}</h1>
          </EmptyTitle>
          {description && <EmptyDescription>{description}</EmptyDescription>}
        </EmptyHeader>
      </Empty>
    </main>
  );
}

export { PageMessage };

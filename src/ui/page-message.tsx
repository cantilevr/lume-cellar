import { Empty, EmptyHeader, EmptyTitle } from "@/ui/empty";

type Props = {
  title: string;
};

function PageMessage({ title }: Props) {
  return (
    <main className="flex min-h-svh">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>
            <h1>{title}</h1>
          </EmptyTitle>
        </EmptyHeader>
      </Empty>
    </main>
  );
}

export { PageMessage };

import { Message } from "@/ui/message";

type Props = React.ComponentProps<typeof Message>;

function PageMessage(props: Props) {
  return (
    <main className="flex min-h-svh">
      <Message {...props} />
    </main>
  );
}

export { PageMessage };

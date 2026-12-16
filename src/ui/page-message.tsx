import { Message } from "@/ui/message";

type Props = React.ComponentProps<typeof Message>;

/** A page that's only a message, filling the screen: the not-found and error pages with no header. */
function PageMessage(props: Props) {
  return (
    <main className="flex min-h-svh">
      <Message {...props} />
    </main>
  );
}

export { PageMessage };

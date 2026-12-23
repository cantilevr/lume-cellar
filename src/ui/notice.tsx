import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/ui/alert";

type Props = {
  children: string;
};

function Notice({ children }: Props) {
  return (
    <Alert>
      <CircleAlert />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export { Notice };

"use client";

import { ErrorMessage } from "./error-message";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: Props) {
  return <ErrorMessage error={error} retry={retry} />;
}

import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { BrowserFailure } from "./browser-failure";
import { REQUEST_ID_HEADER } from "@/platform/observability/request";

type Props = {
  searchParams: Promise<{ in?: string }>;
};

export default async function Fail({ searchParams }: Props) {
  if (process.env.LUME_TEST_FAILURES !== "1") notFound();
  if ((await searchParams).in === "browser") return <BrowserFailure />;

  const id = (await headers()).get(REQUEST_ID_HEADER);
  // The request's id makes each failure its own, so Sentry's Dedupe drops none of them.
  throw new Error(`A failure on the server, for the tests: ${id}`);
}

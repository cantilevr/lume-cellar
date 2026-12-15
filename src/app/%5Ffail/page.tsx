import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { BrowserFailure } from "./browser-failure";
import { requestIdHeader } from "@/platform/observability/request";

type Props = {
  searchParams: Promise<{ in?: string }>;
};

/**
 * A failure on purpose, for the end-to-end tests alone: a 404 unless LUME_TEST_FAILURES is 1. The
 * request's id makes each failure its own, so Sentry's Dedupe drops none of them.
 */
export default async function Fail({ searchParams }: Props) {
  if (process.env.LUME_TEST_FAILURES !== "1") notFound();
  if ((await searchParams).in === "browser") return <BrowserFailure />;
  const id = (await headers()).get(requestIdHeader);
  throw new Error(`A failure on the server, for the tests: ${id}`);
}

import { headers } from "next/headers";
import { WineNotFound } from "@/features/wine";
import { addressHeader } from "@/platform/i18n/address";

/**
 * A wine's notFound(), under the seller's header. A not-found page takes no params, so the
 * seller's address is the proxy's header, which it sets on every path under a seller's.
 */
export default async function NotFound() {
  const address = (await headers()).get(addressHeader);
  return <WineNotFound catalogueHref={`/${address}`} />;
}

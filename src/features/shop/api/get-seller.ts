import { getSeller as getSellerResponse } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { Seller } from "@/features/shop/model/seller";
import { uncached } from "@/platform/api/client";

/**
 * The seller at an address, read once per request and shared by the root layout and the shop's.
 * Nothing in the answer is in a language, so it's asked in none.
 */
const getSeller = cache(async (address: string): Promise<Seller> => {
  const { name, logoUrl, languages } = await getSellerResponse(address, uncached);
  return { name, logoUrl, languages };
});

export { getSeller };

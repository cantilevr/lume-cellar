import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { CartWine } from "@/features/cart/model/cart";
import { uncached } from "@/platform/api/client";

/** The API's own limit: a cart's 21 wines at most fit one page. */
const limit = 50;

/** The published ones among these wines; `next` is ignored, as one page holds them all. */
async function listWinesByIds(address: string, ids: string[]): Promise<CartWine[] | undefined> {
  try {
    const { items } = await listSellerWines(
      encodeURIComponent(address),
      { ids: [...new Set(ids)], limit },
      uncached,
    );
    return items.map(({ id, offers }) => ({
      id,
      offers: offers.map(({ volumeMl, units }) => ({ volumeMl, units })),
    }));
  } catch (error) {
    if (isRefusal(error, "cellar.seller.not_found")) return undefined;
    throw error;
  }
}

export { listWinesByIds };

import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { CartWine } from "@/features/cart/model/cart";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

/** The API's own limit: a cart's 21 wines at most fit one page. */
const limit = 50;

// Keyed by the ids joined: React's `cache` compares an array by identity.
const listWinesByIdsOnce = cache(
  async (address: string, ids: string, language: Language | undefined) => {
    try {
      const { items } = await listSellerWines(
        encodeURIComponent(address),
        { ids: ids.split(","), limit },
        { ...uncached, ...(language && { headers: { "Accept-Language": language } }) },
      );
      return items.map(({ id, producer, name, vintage, photoUrl, offers }): CartWine => ({
        id,
        producer,
        name,
        vintage,
        photoUrl,
        offers: offers.map(({ volumeMl, units, price }) => ({
          volumeMl,
          units,
          price: { cents: price.cents, currency: price.currency },
        })),
      }));
    } catch (error) {
      if (isRefusal(error, "cellar.seller.not_found")) return undefined;
      throw error;
    }
  },
);

/**
 * The published ones among these wines, once per request; `next` is ignored, as one page holds
 * them all. Asked in the page's language for what a line shows; an action, which reads only the
 * formats, asks in none.
 */
async function listWinesByIds(
  address: string,
  ids: string[],
  language?: Language,
): Promise<CartWine[] | undefined> {
  return listWinesByIdsOnce(address, [...new Set(ids)].join(","), language);
}

export { listWinesByIds };

import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { CartWine } from "@/features/cart/model/cart";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

// The API's own limit: a cart's 21 wines at most fit one page.
const LIMIT = 50;

async function listWinesByIds(
  address: string,
  ids: string[],
  language?: Language,
): Promise<CartWine[] | undefined> {
  try {
    // One page holds them all, so `next` is ignored.
    const { items } = await listSellerWines(
      encodeURIComponent(address),
      { ids: [...new Set(ids)], limit: LIMIT },
      // An action, which reads only the formats, asks in no language.
      { ...uncached, ...(language && { headers: { "Accept-Language": language } }) },
    );
    return items.map(({ id, producer, name, vintage, photoUrl, offers }) => ({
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
}

export { listWinesByIds };

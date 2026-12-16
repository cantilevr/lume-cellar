import { getSellerWine, isRefusal, schemas } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { Wine } from "@/features/wine/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

/**
 * A seller's published wine, in the page's language, read once per request and shared by the page
 * and its title; none when it isn't published, isn't the seller's, or no seller has the address,
 * and, without a call, when its id isn't a UUID, as the API's own schema says. Any other failure is
 * thrown, for the error page. The address and the id are encoded, as `getSeller` does.
 */
const getWine = cache(
  async (address: string, wineId: string, language: Language): Promise<Wine | undefined> => {
    if (!schemas.GetSellerWineParams.shape.wineId.safeParse(wineId).success) return undefined;
    try {
      const wine = await getSellerWine(encodeURIComponent(address), encodeURIComponent(wineId), {
        ...uncached,
        headers: { "Accept-Language": language },
      });
      return {
        id: wine.id,
        producer: wine.producer,
        name: wine.name,
        vintage: wine.vintage,
        region: wine.region,
        grapes: wine.grapes,
        alcohol: wine.alcohol,
        notes: wine.notes,
        photoUrl: wine.photoUrl,
        sheetUrl: wine.sheetUrl,
        offers: wine.offers.map(({ id, label, units, volumeMl, price }) => ({
          id,
          label,
          units,
          volumeMl,
          price: { cents: price.cents, currency: price.currency },
        })),
      };
    } catch (error) {
      if (isRefusal(error, "cellar.wine.not_found") || isRefusal(error, "cellar.seller.not_found"))
        return undefined;
      throw error;
    }
  },
);

export { getWine };

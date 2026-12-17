import { getSellerWine, isRefusal, schemas } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { Wine } from "@/features/wine/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

const getWine = cache(
  async (address: string, wineId: string, language: Language): Promise<Wine | undefined> => {
    if (!schemas.GetSellerWineParams.shape.wineId.safeParse(wineId).success) return undefined;
    try {
      // A UUID needs no encoding.
      const wine = await getSellerWine(encodeURIComponent(address), wineId, {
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

import type { PublicWineResponse } from "@cantilevr/lume-api-client";

function aPublicWine(wine: Partial<PublicWineResponse> = {}): PublicWineResponse {
  return {
    id: "0190a4c2-0000-7000-8000-000000000001",
    producer: "Quinta do Crasto",
    name: "Crasto Superior",
    region: "Douro",
    grapes: ["Touriga Nacional"],
    vintage: 2020,
    alcohol: 140,
    notes: null,
    offers: [],
    photoUrl: null,
    sheetUrl: null,
    ...wine,
  };
}

function aWinePage(items: PublicWineResponse[], next: string | null = null) {
  return { items, next, total: null };
}

export { aPublicWine, aWinePage };

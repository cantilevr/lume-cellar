// Stands in for lume's API in the end-to-end tests, until they run against its image (LUME-239):
// one seller, casa-ferreira, with three published wines; any other address is no seller's, so its
// pages are the catalogue's not-found page. The wines have no photo: the image optimiser would
// fetch it from files.lumeserve.com, which the tests don't reach.
import { createServer } from "node:http";

const port = Number(process.env.PORT);

const seller = {
  name: "Casa Ferreira",
  logoUrl: null,
  whatsapp: "+351912345678",
  languages: ["pt"],
  filters: { producers: [], regions: [], grapes: [] },
};

const wine = (
  id: string,
  producer: string,
  name: string,
  vintage: number | null,
  region: string | null,
) => ({
  id,
  producer,
  name,
  region,
  grapes: [],
  vintage,
  alcohol: 135,
  notes: null,
  offers: [],
  photoUrl: null,
  sheetUrl: null,
});

const wines = {
  items: [
    wine("0190a4c2-0000-7000-8000-000000000001", "Niepoort", "Redoma", 2021, "Douro"),
    wine(
      "0190a4c2-0000-7000-8000-000000000002",
      "Quinta do Crasto",
      "Crasto Superior",
      2020,
      "Douro",
    ),
    wine("0190a4c2-0000-7000-8000-000000000003", "Vinhos Ferreira", "Tinto de Mesa", null, null),
  ],
  next: null,
  total: null,
};

const answers: Record<string, unknown> = {
  "/cellar/sellers/casa-ferreira": seller,
  "/cellar/sellers/casa-ferreira/wines": wines,
};

createServer((request, response) => {
  const path = new URL(request.url ?? "/", "http://api").pathname;
  if (path === "/_health") {
    response.writeHead(200).end();
    return;
  }
  const body = answers[path];
  if (body) {
    response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
    return;
  }
  response
    .writeHead(404, { "content-type": "application/problem+json" })
    .end(JSON.stringify({ type: "about:blank", status: 404, code: "cellar.seller.not_found" }));
}).listen(port);

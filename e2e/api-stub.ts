// Stands in for lume's API in the end-to-end tests, until they run against its image (LUME-239):
// no address is a seller's, so every seller's page is the catalogue's not-found page.
import { createServer } from "node:http";

const port = Number(process.env.PORT);

createServer((request, response) => {
  if (request.url === "/_health") {
    response.writeHead(200).end();
    return;
  }
  response
    .writeHead(404, { "content-type": "application/problem+json" })
    .end(JSON.stringify({ type: "about:blank", status: 404, code: "cellar.seller.not_found" }));
}).listen(port);
